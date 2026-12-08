// Runs a learner's PHP and turns what it did into the same TraceResult JSON that the Python and
// JavaScript tracers make. instrument.ts rewrites the code; runtime.php (run by a real PHP 8.4,
// compiled to WebAssembly) records the steps; this file glues the two together. It doesn't care
// where PHP lives: the worker hands it the browser's PHP, the tests hand it Node's.

import type { CodeError, NodeIo, RunCase, TestResult, TraceResult, Value } from '../types'
import { instrument } from './instrument'
import runtimeSource from './runtime.php?raw'

const MAX_STEPS = 2000
/** What the runtime prints before its result, so stray output can't be taken for it. */
const MARKER = '\x01__CT__'

/** A PHP that can run a whole program from a clean slate and give back what it printed. */
export interface PhpEngine {
  run(code: string): Promise<string>
}

/** The runtime's own functions and classes, then the lines that read the request and run the code. */
function program(request: Record<string, unknown>): string {
  const json = JSON.stringify(request)
  return `${runtimeSource}
$__ct_req = json_decode(<<<'__CT_JSON'
${json}
__CT_JSON, true);
__CtRun::begin($__ct_req);
try { eval($__ct_req['code']); } catch (\\Throwable $__ct_e) { __CtRun::fail($__ct_e); }
__CtRun::after(get_defined_vars());
`
}

async function exec<T>(engine: PhpEngine, request: Record<string, unknown>): Promise<T> {
  const out = await engine.run(program(request))
  const at = out.lastIndexOf(MARKER)
  if (at < 0) throw new Error(`PHP stopped without a result: ${out.slice(-300)}`)
  return JSON.parse(out.slice(at + MARKER.length)) as T
}

/**
 * A syntax error in PHP's own words. The parser that finds it (php-parser, in instrument.ts) names
 * tokens its own way, so PHP itself parses the code too, without running it (token_get_all with
 * TOKEN_PARSE). Code PHP accepts but the parser doesn't is newer syntax than the visualizer knows.
 */
async function syntaxError(engine: PhpEngine, source: string, found: CodeError): Promise<CodeError> {
  const code = /^\s*<\?php\b/.test(source) ? source : `<?php ${source}`
  const check = `<?php
try { token_get_all(${phpText(code)}, TOKEN_PARSE); echo "\x01__CT__null"; }
catch (\ParseError $e) { echo "\x01__CT__", json_encode(['message' => $e->getMessage(), 'line' => $e->getLine()]); }`
  try {
    const out = await engine.run(check)
    const at = out.lastIndexOf(MARKER)
    const php = at < 0 ? null : (JSON.parse(out.slice(at + MARKER.length)) as { message: string; line: number } | null)
    if (!php) return { ...found, message: `the visualizer can't read this PHP yet (${found.message})` }
    return { kind: 'syntax', message: php.message, line: php.line, ...(php.line === found.line && found.col !== undefined && { col: found.col }) }
  } catch {
    return found
  }
}

/** `twoSum([2, 7, 11, 15], 9)`, with PHP's arrays. */
function callText(call: { name: string; args: unknown[] }) {
  return `${call.name}(${call.args.map((a) => phpText(a)).join(', ')})`
}

/** A JSON value as PHP code: arrays as `[1, 2]` and `['a' => 1]`, strings in single quotes. */
export function phpText(v: unknown): string {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (Array.isArray(v)) return `[${v.map(phpText).join(', ')}]`
  return `[${Object.entries(v as Record<string, unknown>).map(([k, x]) => `${phpText(k)} => ${phpText(x)}`).join(', ')}]`
}

type Traced = {
  steps: Extract<TraceResult, { ok: true }>['steps']
  truncated: boolean
  error: Extract<TraceResult, { ok: true }>['error']
  stdout: string
  console: Extract<TraceResult, { ok: true }>['console']
  result: Value | null
}

/**
 * Trace `source`. With `call`, also call that function once the code has run
 * (LeetCode style) and trace its body.
 */
export async function runTraced(
  engine: PhpEngine,
  source: string,
  call: { name: string; args: unknown[] } | null = null,
  maxSteps = MAX_STEPS,
  io?: NodeIo,
): Promise<TraceResult> {
  const made = instrument(source, 'trace')
  if ('error' in made) return { ok: false, error: await syntaxError(engine, source, made.error) }
  const r = await exec<Traced>(engine, { mode: 'trace', code: made.code, classes: made.classes, call, maxSteps, io: io ?? null })
  return {
    ok: true,
    steps: r.steps,
    pointers: made.pointers,
    truncated: r.truncated,
    error: r.error,
    stdout: r.stdout,
    console: r.console,
    result: r.result,
    call: call ? callText(call) : null,
    plans: made.plans,
    loops: made.loops,
    checks: made.checks,
    blocks: made.blocks,
    cells: made.cells,
    heaps: made.heaps,
  }
}

type Tested = {
  tests: (Omit<TestResult, 'passed'> & { passed: boolean | null; json?: unknown })[] | null
  error: { message: string } | null
}

/**
 * Run `name(...case.args)` for each case without tracing. Answers are compared in any order when `case.unordered` is set.
 * A case with `run` instead runs that code (a function body that can use `name`) and checks what it returns.
 */
export async function runTests(
  engine: PhpEngine,
  source: string,
  name: string,
  cases: RunCase[],
  io?: NodeIo,
  /** The time limit per case; the app keeps the 2 second default, the Node tests allow more. */
  seconds?: number,
): Promise<TestResult[]> {
  const made = instrument(source, 'guard')
  if ('error' in made) {
    const error = await syntaxError(engine, source, made.error)
    return cases.map(() => ({ passed: false, got: null, error: `ParseError: ${error.message}` }))
  }
  const r = await exec<Tested>(engine, { mode: 'guard', code: made.code, classes: made.classes, name, tests: cases, io: io ?? null, seconds: seconds ?? null })
  if (!r.tests) {
    const error = r.error?.message ?? 'the code stopped before the tests ran'
    return cases.map(() => ({ passed: false, got: null, error }))
  }
  return r.tests.map((t, i) => {
    const c = cases[i]
    const { json, ...rest } = t
    if (t.passed !== null) return rest as TestResult
    const passed = c.unordered && Array.isArray(json) && Array.isArray(c.expected) ? sameItems(json, c.expected) : equal(json, c.expected)
    return { ...rest, passed }
  })
}

function equal(a: unknown, b: unknown): boolean {
  if (Object.is(a, b) || a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => equal(v, b[i]))
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const ka = Object.keys(a)
    const kb = Object.keys(b)
    return ka.length === kb.length && ka.every((k) => equal((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  }
  return false
}

/** The same items in any order (each list's items compared as written). */
function sameItems(a: unknown[], b: unknown[]) {
  const key = (v: unknown) => JSON.stringify(v) ?? String(v)
  const sa = a.map(key).sort()
  const sb = b.map(key).sort()
  return sa.length === sb.length && sa.every((v, i) => v === sb[i])
}
