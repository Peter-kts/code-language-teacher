// Rewrites a learner's PHP so it reports on itself while it runs: the PHP side of what
// src/python/tracer.py does with sys.settrace, and src/js/instrument.ts does for JavaScript.
//
// PHP has no hook that fires on every line, so each statement gets a call in front of it,
// `__ct_s(7, get_defined_vars());`, that hands the runtime (runtime.php) every variable in
// scope. The parts of each assignment are wrapped in `__ct_r(id, value)` so the visualizer
// can say what a change was made of, and every function reports when it starts and ends.
//
// Unlike the JavaScript instrumenter, this one never prints a new syntax tree. It parses the
// code (with php-parser) only to learn where things are, then splices small pieces of text into
// the original at those places. Nothing moves to another line, so the line numbers PHP gives in
// its own errors still match the learner's code.

import { Engine } from 'php-parser'
import type { AssignPlan, CellSpec, CheckPlan, CodeError, ExprPlan, LoopBlock, LoopPlan, PointerSpec, TargetPlan } from '../types'

// php-parser's nodes; loosely typed, since this file looks at many kinds.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Node = { kind: string; loc: { start: Pos; end: Pos }; [key: string]: any }
type Pos = { line: number; column: number; offset: number }

export const HIDDEN_PREFIX = '_ct_idx_'
export const MODULE = '<module>'
const MAX_SEQ_PARTS = 8

/** `trace` records everything; `guard` only counts statements (for the untraced test runs). */
export type Mode = 'trace' | 'guard'

export interface Instrumented {
  /** The code to hand to eval(): PHP mode at its start, so it begins `?>` when the learner's code opens with `<?php`. */
  code: string
  plans: AssignPlan[]
  loops: LoopPlan[]
  pointers: PointerSpec[]
  checks: CheckPlan[]
  blocks: LoopBlock[]
  cells: CellSpec[]
  /** Classes and functions the code declares (lower case), so the runtime doesn't declare its own of the same name. */
  classes: string[]
  functions: string[]
  /** Variables that hold one of PHP's heaps (`$h = new SplMinHeap()`), drawn as a heap tree. */
  heaps: string[]
}

const parser = new Engine({
  parser: { php8: true, version: '8.4', extractDoc: false, suppressErrors: false },
  ast: { withPositions: true, withSource: false },
  lexer: { short_tags: false },
})

/** Whether the code starts in PHP mode itself (has an opening `<?php` tag), or is bare PHP statements. */
const hasOpenTag = (source: string) => /^\s*<\?php\b/.test(source)

/** Parse and rewrite `source`; a syntax error comes back as a CodeError. */
export function instrument(source: string, mode: Mode = 'trace'): Instrumented | { error: CodeError } {
  const tagged = hasOpenTag(source)
  let program: Node
  try {
    program = (tagged ? parser.parseCode(source, 'code.php') : parser.parseEval(source)) as unknown as Node
  } catch (err) {
    const e = err as Error & { lineNumber?: number; columnNumber?: number }
    return {
      error: {
        kind: 'syntax',
        message: String(e.message).replace(/^Parse Error : /, '').replace(/ on line \d+$/, ''),
        line: e.lineNumber ?? 1,
        col: (e.columnNumber ?? 0) + 1,
      },
    }
  }
  widenParens(program, source)
  const t = new Instrumenter(source, mode)
  t.program(program)
  const pointers = [...t.hiddenPointers, ...indexPointers(program)]
  const code = t.output()
  return {
    // eval() starts in PHP mode, so `?>` steps out of it for the learner's own `<?php` (and keeps every line in place).
    code: tagged ? `?>${code}` : code,
    plans: t.plans,
    loops: loopPlans(program, source),
    pointers,
    checks: t.checks,
    blocks: t.blocks,
    cells: cellPointers(program),
    classes: t.classes,
    functions: t.functions,
    heaps: t.heaps,
  }
}

// ---- helpers ----

/** Calls `visit` on every node under `node`, depth first. */
function walk(node: unknown, visit: (n: Node) => void) {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) {
    node.forEach((n) => walk(n, visit))
    return
  }
  const n = node as Node
  if (typeof n.kind === 'string') visit(n)
  for (const key of Object.keys(n)) {
    if (key === 'loc') continue
    const v = n[key]
    if (v && typeof v === 'object') walk(v, visit)
  }
}

const isVar = (n: Node | null | undefined, name?: string): boolean =>
  !!n && n.kind === 'variable' && typeof n.name === 'string' && (name === undefined || n.name === name)
const varName = (n: Node) => `$${n.name}`
/** Values that read like code but are fixed: shown as literals, not as variables read. */
const isLiteral = (n: Node | null): boolean => {
  if (!n) return false
  switch (n.kind) {
    case 'number':
    case 'string':
    case 'boolean':
    case 'nullkeyword':
      return true
    case 'unary':
      return ['-', '+'].includes(n.type) && isLiteral(n.what)
    case 'array':
      return n.items.every((e: Node | null) => e && e.kind === 'entry' && !e.byRef && !e.unpack && (!e.key || isLiteral(e.key)) && isLiteral(e.value))
    case 'new':
      return n.what.kind === 'name' && n.arguments.every(isLiteral)
    case 'name':
      return /^[A-Z_][A-Z0-9_]*$/.test(n.name) || ['INF', 'NAN'].includes(n.name)
  }
  return false
}

/**
 * php-parser leaves the brackets out of a bracketed expression's position: in `(new A())->m()`
 * the `new` starts after the `(`. Widen those positions to take one pair of brackets in, so
 * wrapping or stepping in front of the expression keeps the brackets with it.
 */
function widenParens(n: Node, source: string) {
  if (!n || typeof n !== 'object') return
  if (n.parenthesizedExpression && n.loc) {
    let s = n.loc.start.offset - 1
    while (s >= 0 && /\s/.test(source[s])) s--
    let e = n.loc.end.offset
    while (e > n.loc.start.offset && /[\s;]/.test(source[e - 1])) e--
    while (e < source.length && /\s/.test(source[e])) e++
    if (source[s] === '(' && source[e] === ')') {
      const column = Math.max(0, n.loc.start.column - (n.loc.start.offset - s))
      n.loc = { ...n.loc, start: { ...n.loc.start, offset: s, column }, end: { ...n.loc.end, offset: e + 1 } }
    }
  }
  for (const key of Object.keys(n)) {
    if (key === 'loc') continue
    const v = n[key]
    if (Array.isArray(v)) v.forEach((c) => c && typeof c === 'object' && widenParens(c, source))
    else if (v && typeof v === 'object' && typeof v.kind === 'string') {
      widenParens(v, source)
      // `(new A())->m()`: the call (and its statement) starts at the widened bracket too.
      if (n.loc && v.loc && v.loc.start.offset < n.loc.start.offset) {
        if (source.slice(v.loc.start.offset, n.loc.start.offset).trim() === '(') n.loc = { ...n.loc, start: v.loc.start }
        // `$a instanceof B && $c` and `$a instanceof B ? 2 : 1`: php-parser starts the && (or the
        // ?:) at the operator. A binary expression starts where its left side does, a ternary
        // where its test does.
        else if ((n.kind === 'bin' && key === 'left') || (n.kind === 'retif' && key === 'test')) n.loc = { ...n.loc, start: v.loc.start }
      }
    }
  }
}

const HEAP_CLASSES = new Set(['splminheap', 'splmaxheap', 'splpriorityqueue'])

const AUG_OPS: Record<string, string> = {
  '+=': '+', '-=': '-', '*=': '*', '/=': '/', '%=': '%', '**=': '**', '.=': '.', '<<=': '<<', '>>=': '>>',
  '|=': '|', '^=': '^', '&=': '&', '??=': '??',
}
const ARITHMETIC = new Set(['+', '-', '*', '/', '%', '**', '.', '<<', '>>', '|', '^', '&'])

/**
 * Built-in functions that change an argument in place (it is passed "by reference"), by the
 * argument positions they change. Those arguments can't be wrapped in `__ct_r(...)`, since a
 * function's result isn't a variable PHP can change. -1 means every argument.
 */
const BY_REF: Record<string, number[]> = {
  array_multisort: [-1], array_pop: [0], array_push: [0], array_shift: [0], array_splice: [0], array_unshift: [0],
  array_walk: [0], array_walk_recursive: [0], arsort: [0], asort: [0], krsort: [0], ksort: [0], natcasesort: [0],
  natsort: [0], rsort: [0], shuffle: [0], sort: [0], uasort: [0], uksort: [0], usort: [0], end: [0], reset: [0],
  next: [0], prev: [0], each: [0], extract: [0], preg_match: [2], preg_match_all: [2], preg_replace: [4],
  preg_replace_callback: [4], str_replace: [3], str_ireplace: [3], settype: [0], parse_str: [1], mb_parse_str: [1],
  similar_text: [2], sscanf: [-1], exec: [1, 2], is_callable: [2], stream_select: [0, 1, 2], list: [-1],
}

/** Built-ins whose first argument is the array they change: `array_push($stack, $n)` is the stack's `stack.append(n)`. */
const MUTATORS = new Set([
  'array_push', 'array_pop', 'array_shift', 'array_unshift', 'array_splice', 'sort', 'rsort', 'usort', 'uasort', 'uksort',
  'ksort', 'krsort', 'asort', 'arsort', 'shuffle', 'natsort', 'natcasesort', 'array_walk',
])

/** Statements that declare something rather than run: no step in front of them. */
const DECLARATIONS = new Set(['function', 'class', 'interface', 'trait', 'enum', 'namespace', 'usegroup', 'declare', 'inline', 'noop', 'label', 'halt'])

/**
 * Where pieces meet at the same place, they go in this order: braces and function frames
 * outermost (`a`), then statement-level calls like steps (`b`), then wrappers around
 * expressions (`c`), innermost last. Closing pieces mirror that.
 */
type Layer = 'a' | 'b' | 'c'

interface Insert {
  at: number
  text: string
  close: boolean
  cls: Layer
  /** For a wrapper, where its other half is: wrappers spanning more go outside. */
  other: number
  /** Among wrappers of the same code, the higher goes outside. */
  layer: number
  seq: number
}

const CLASS_ORDER: Record<Layer, number> = { a: 0, b: 1, c: 2 }

/** Where a function's frame and steps get their names and `$this`. */
interface Fn {
  /** Passes `$this` to each step (a method that isn't static). */
  self: boolean
}

class Instrumenter {
  plans: AssignPlan[] = []
  checks: CheckPlan[] = []
  blocks: LoopBlock[] = []
  hiddenPointers: PointerSpec[] = []
  classes: string[] = []
  functions: string[] = []
  heaps: string[] = []
  private inserts: Insert[] = []
  private seq = 0
  private ids = 0
  /** Argument positions passed by reference, for the functions and methods the code declares (lower case). */
  private byRef = new Map<string, number[]>()
  /** Hidden index counters for `foreach ($nums as $n)`, shared by loops with the same names. */
  private sharedHidden = new Map<string, string>()
  private fn: Fn = { self: false }
  /** The foreach loops the statement being rewritten is inside, innermost last, for `continue`. */
  private loops: { kind: 'foreach' | 'other'; line: number }[] = []

  constructor(
    private source: string,
    private mode: Mode,
  ) {
  }

  output(): string {
    const sorted = [...this.inserts].sort((a, b) => {
      if (a.at !== b.at) return a.at - b.at
      if (a.close !== b.close) return a.close ? -1 : 1
      if (!a.close) {
        if (a.cls !== b.cls) return CLASS_ORDER[a.cls] - CLASS_ORDER[b.cls]
        if (a.other !== b.other) return b.other - a.other
        if (a.layer !== b.layer) return b.layer - a.layer
        return a.seq - b.seq
      }
      if (a.cls !== b.cls) return CLASS_ORDER[b.cls] - CLASS_ORDER[a.cls]
      if (a.other !== b.other) return b.other - a.other
      if (a.layer !== b.layer) return a.layer - b.layer
      return b.seq - a.seq
    })
    let out = ''
    let from = 0
    for (const ins of sorted) {
      out += this.source.slice(from, ins.at) + ins.text
      from = ins.at
    }
    return out + this.source.slice(from)
  }

  private open(at: number, text: string, cls: Layer = 'b', other = at, layer = 0) {
    this.inserts.push({ at, text, close: false, cls, other, layer, seq: this.seq++ })
  }

  private close(at: number, text: string, cls: Layer = 'b', other = at, layer = 0) {
    this.inserts.push({ at, text, close: true, cls, other, layer, seq: this.seq++ })
  }

  /** A pair of braces (or a frame's try block) around code from `start` to `end`. */
  private brace(start: number, end: number, before: string, after: string) {
    // Nothing between them (an empty function body): one piece, so the two halves can't swap.
    if (start >= end) return this.open(start, before + after, 'a', end, 1)
    this.open(start, before, 'a', end, 1)
    this.close(end, after, 'a', start, 1)
  }

  private get tracing() {
    return this.mode === 'trace'
  }

  // ---- positions ----

  /** Where a node's own text ends: php-parser counts a statement's `;` into the expression at its end. */
  private end(n: Node): number {
    let e = n.loc.end.offset
    while (e > n.loc.start.offset && /[\s;]/.test(this.source[e - 1])) e--
    return e
  }

  private text(n: Node) {
    return this.source.slice(n.loc.start.offset, this.end(n)).split(/\s+/).join(' ')
  }

  /** Where a node sits on its line, as 1-based columns (none if it spans lines). */
  private span(n: Node): { line?: number; start?: number; end?: number } {
    const { start } = n.loc
    const endOffset = this.end(n)
    const before = this.source.slice(start.offset, endOffset)
    if (before.includes('\n')) return {}
    return { line: start.line, start: start.column + 1, end: start.column + 1 + before.length }
  }

  // ---- what goes in ----

  /** `__ct_s(line, get_defined_vars())`, with `$this` in a method. */
  private stepCall(line: number) {
    if (!this.tracing) return `__ct_s(${line})`
    return this.fn.self ? `__ct_s(${line}, get_defined_vars(), $this)` : `__ct_s(${line}, get_defined_vars())`
  }

  private stepBefore(at: number, line: number) {
    this.open(at, `${this.stepCall(line)}; `)
  }

  // ---- program structure ----

  program(program: Node) {
    this.collectDeclarations(program)
    this.statements(program.children)
  }

  /** Names the code declares, and which of its functions' arguments are passed by reference. */
  private collectDeclarations(program: Node) {
    walk(program, (n) => {
      if (['class', 'interface', 'trait', 'enum'].includes(n.kind) && n.name?.name) this.classes.push(String(n.name.name).toLowerCase())
      if (n.kind === 'function' && n.name?.name) this.functions.push(String(n.name.name).toLowerCase())
      // A heap's items come out smallest (or biggest) first, which is itself a valid heap to draw.
      if (n.kind === 'assign' && n.operator === '=' && isVar(n.left) && n.right?.kind === 'new' && n.right.what?.kind === 'name') {
        const cls = String(n.right.what.name).replace(/^\\/, '').toLowerCase()
        if (HEAP_CLASSES.has(cls) && !this.heaps.includes(varName(n.left))) this.heaps.push(varName(n.left))
      }
      if ((n.kind === 'function' || n.kind === 'method') && n.name?.name) {
        const refs = (n.arguments as Node[]).flatMap((p, i) => (p.byref ? [i] : []))
        if (refs.length) this.byRef.set(String(n.name.name).toLowerCase(), refs)
      }
    })
  }

  private statements(list: Node[]) {
    for (const s of list) this.statement(s)
  }

  /**
   * A loop or if body: braced, so a step can go in front of a lone statement (`if ($x) return 1;`
   * becomes `if ($x) { __ct_s(...); return 1; }`).
   */
  private body(s: Node | null) {
    if (!s) return
    if (s.kind === 'block') {
      this.statements(s.children)
      return
    }
    if (s.kind === 'noop') return
    this.brace(s.loc.start.offset, s.loc.end.offset, '{ ', ' }')
    this.statement(s)
  }

  private statement(s: Node) {
    const line = s.loc.start.line
    const at = s.loc.start.offset
    if (DECLARATIONS.has(s.kind)) {
      if (s.kind === 'function') this.functionBody(s, s.name.name, false)
      else if (s.kind === 'class' || s.kind === 'trait' || s.kind === 'enum') this.classBody(s)
      else if (s.kind === 'namespace') this.statements(s.children)
      else if (s.kind === 'declare' && s.children) this.statements(s.children)
      return
    }
    switch (s.kind) {
      case 'block':
        this.statements(s.children)
        return
      case 'expressionstatement':
        this.stepBefore(at, line)
        this.expressionStatement(s, line)
        return
      case 'if':
        this.ifStatement(s, 'if')
        return
      case 'for':
        this.forStatement(s)
        return
      case 'while':
        this.whileStatement(s)
        return
      case 'do':
        this.doStatement(s)
        return
      case 'foreach':
        this.foreachStatement(s)
        return
      case 'switch':
        this.stepBefore(at, line)
        this.expression(s.test)
        this.loops.push({ kind: 'other', line })
        for (const c of s.body?.children ?? []) {
          if (c.test) this.expression(c.test)
          if (c.body) this.statements(c.body.children)
        }
        this.loops.pop()
        return
      case 'try':
        this.stepBefore(at, line)
        this.statements(s.body.children)
        for (const c of s.catches) this.statements(c.body.children)
        if (s.always) this.statements(s.always.children)
        return
      case 'return':
        this.stepBefore(at, line)
        if (s.expr) {
          this.expression(s.expr)
          if (this.tracing) this.wrapRaw(s.expr, '__ct_v(', ')', 1)
        }
        return
      case 'continue':
        this.stepBefore(at, line)
        this.continueStatement(s)
        return
      case 'static':
      case 'global':
      case 'unset':
        this.stepBefore(at, line)
        if (s.kind === 'unset') s.variables.forEach((v: Node) => this.keysOf(v))
        return
      default:
        // echo, print, break, throw and the like.
        this.stepBefore(at, line)
        this.expression(s)
    }
  }

  /** A `continue` in a foreach skips the end of its body, so the loop line's step goes in front of it. */
  private continueStatement(s: Node) {
    const loop = this.loops[this.loops.length - 1]
    const levels = s.level?.kind === 'number' ? Number(s.level.value) : 1
    if (loop?.kind === 'foreach' && levels === 1) this.open(s.loc.start.offset, `${this.stepCall(loop.line)}; `)
  }

  private classBody(c: Node) {
    for (const m of c.body ?? []) {
      if (m.kind === 'method' && m.body) this.functionBody(m, m.name.name, !m.isStatic)
    }
  }

  /**
   * `{ __ct_e(name, captured, params); try { body } catch (\Throwable $__ct_err) { __ct_x($__ct_err); throw $__ct_err; } finally { __ct_o(get_defined_vars()); } }`
   */
  private functionBody(fn: Node, name: string, self: boolean, captured: string[] = []) {
    const params = (fn.arguments as Node[]).map((p) => `$${p.name.name}`)
    const saved = this.fn
    const savedLoops = this.loops
    this.fn = { self }
    this.loops = []
    const body: Node = fn.body
    if (this.tracing) {
      const list = (xs: string[]) => `[${xs.map((x) => `'${x}'`).join(', ')}]`
      const self = this.fn.self ? ', $this' : ''
      this.brace(
        body.loc.start.offset + 1,
        body.loc.end.offset - 1,
        ` __ct_e(${phpString(name)}, ${list(captured)}, ${list(params)}); try {`,
        ` } catch (\\Throwable $__ct_err) { __ct_x($__ct_err); throw $__ct_err; } finally { __ct_o(get_defined_vars()${self}); } `,
      )
    }
    this.statements(body.children)
    this.fn = saved
    this.loops = savedLoops
  }

  /** `fn($x) => $x * 2`: its body is one expression, run through `__ct_a` so it still gets a frame and a step. */
  private arrowFunction(fn: Node, name: string) {
    const params = (fn.arguments as Node[]).map((p) => `$${p.name.name}`)
    const saved = this.fn
    this.fn = { self: false }
    const line = fn.body.loc.start.line
    const list = `[${params.map((x) => `'${x}'`).join(', ')}]`
    const head = this.tracing ? `__ct_a(${phpString(name)}, ${line}, ${list}, get_defined_vars(), fn() => ` : `__ct_a(fn() => `
    this.wrapRaw(fn.body, head, ')', 3)
    this.expression(fn.body)
    this.fn = saved
  }

  private ifStatement(s: Node, kind: 'if' | 'elif') {
    const line = s.loc.start.line
    if (kind === 'if') this.stepBefore(s.loc.start.offset, line)
    this.check(s.test, kind, line, kind === 'elif')
    if (s.shortForm) {
      // `if (...): ... endif;` keeps its statements in a block.
      this.statements(s.body.children)
    } else this.body(s.body)
    const alt: Node | null = s.alternate
    if (!alt) return
    // `elseif` and `else if` both step on their own line, inside their test (nothing can go between `else` and `if`).
    if (alt.kind === 'if') this.ifStatement(alt, 'elif')
    else if (s.shortForm) this.statements(alt.children)
    else this.body(alt)
  }

  /**
   * Record a test's parts and whether it came out true: `__ct_b(id, test)`. With `step`, the test also
   * steps first (`__ct_s(...) && __ct_b(...)`), for tests that run again and again or sit after an `else`.
   */
  private check(test: Node | null, kind: CheckPlan['kind'], line: number, step: boolean) {
    if (!test) return
    const plan = this.tracing && !isLiteral(test) ? this.expr(test) : (this.expression(test), null)
    if (plan) {
      this.ids += 1
      this.checks.push({ line, kind, id: this.ids, value: plan })
      this.wrapRaw(test, `__ct_b(${this.ids}, `, ')', 1)
    }
    if (step) this.wrapRaw(test, `${this.stepCall(line)} && (`, ')', 2)
    return plan
  }

  private forStatement(s: Node) {
    const line = s.loc.start.line
    this.stepBefore(s.loc.start.offset, line)
    for (const init of s.init as Node[]) {
      if (init.kind === 'assign' && init.operator === '=' && isVar(init.left)) {
        this.plans.push({ line, op: null, targets: [{ kind: 'name', name: varName(init.left) }], value: this.planOnly(init.right) })
      }
      this.expression(init)
    }
    for (const inc of s.increment as Node[]) this.updatePlan(inc, line)
    const test: Node | null = s.test.length === 1 ? s.test[0] : null
    const counted = test ? this.countLoop(s, test) : null
    const plan = test ? this.check(test, 'for', line, false) : null
    if (!test) (s.test as Node[]).forEach((t) => this.expression(t))
    this.blocks.push({
      line,
      end: s.loc.end.line,
      kind: 'for',
      ...(plan && { check: this.ids }),
      ...(counted && plan ? { count: counted(plan) } : {}),
    })
    ;(s.increment as Node[]).forEach((inc) => this.expression(inc))
    // The step before each increment shows the loop line again, as Python's `for` line does on every pass.
    const step = this.stepCall(line)
    const incs = s.increment as Node[]
    if (incs.length) this.open(incs[0].loc.start.offset, `${step}, `)
    else this.open(this.forIncrementSlot(s), step)
    this.loops.push({ kind: 'other', line })
    if (s.shortForm) this.statements(s.body.children)
    else this.body(s.body)
    this.loops.pop()
  }

  /** Where the (empty) increment of `for (...; ...; )` goes: just before the `)` that ends the head. */
  private forIncrementSlot(s: Node): number {
    const bodyStart = s.body.loc.start.offset
    let i = bodyStart - 1
    while (i > s.loc.start.offset && this.source[i] !== ')') i--
    return i
  }

  /**
   * `for ($i = a; $i < b; $i++)` (or counting down with `$i--` and `>`): how many passes it makes
   * is b - a, read from the values its first check recorded.
   */
  private countLoop(s: Node, t: Node): ((test: ExprPlan) => LoopBlock['count']) | null {
    const init: Node | null = s.init.length === 1 ? s.init[0] : null
    const v = init?.kind === 'assign' && init.operator === '=' && isVar(init.left) ? init.left.name : null
    const u: Node | null = s.increment.length === 1 ? s.increment[0] : null
    if (!v || t.kind !== 'bin' || !isVar(t.left, v) || !u) return null
    let step: 1 | -1 | null = null
    if ((u.kind === 'post' || u.kind === 'pre') && isVar(u.what, v)) step = u.type === '+' ? 1 : -1
    else if (u.kind === 'assign' && isVar(u.left, v) && u.right.kind === 'number' && Number(u.right.value) === 1)
      step = u.operator === '+=' ? 1 : u.operator === '-=' ? -1 : null
    const op: string = t.type
    if (step === null || !(step === 1 ? ['<', '<='] : ['>', '>=']).includes(op)) return null
    return (test) => {
      const [from, to] = test.kind === 'other' ? test.parts : []
      const limit = to?.kind === 'const' ? to.value[1] : null
      if (from?.id === undefined || (to?.id === undefined && limit === null)) return undefined
      return { from: from.id, to: to.id ?? { value: limit! }, step: step!, inclusive: op.length === 2 }
    }
  }

  /** `$i++` in a for loop's increment: its plan, so the counter's change reads as +1. */
  private updatePlan(u: Node, line: number) {
    if ((u.kind === 'post' || u.kind === 'pre') && isVar(u.what)) {
      this.plans.push({ line, op: u.type === '+' ? '+' : '-', targets: [{ kind: 'name', name: varName(u.what) }], value: one() })
    } else if (u.kind === 'assign' && isVar(u.left)) {
      this.plans.push({ line, op: AUG_OPS[u.operator] ?? null, targets: [{ kind: 'name', name: varName(u.left) }], value: this.planOnly(u.right) })
    }
  }

  private whileStatement(s: Node) {
    const line = s.loc.start.line
    this.blocks.push({ line, end: s.loc.end.line, kind: 'while' })
    const block = this.blocks[this.blocks.length - 1]
    // A step on every check of the condition, including the first.
    const plan = this.check(s.test, 'while', line, true)
    if (plan) block.check = this.ids
    this.loops.push({ kind: 'other', line })
    if (s.shortForm) this.statements(s.body.children)
    else this.body(s.body)
    this.loops.pop()
  }

  private doStatement(s: Node) {
    const line = s.loc.start.line
    // The body comes first; the loop steps on its `while` line before each further pass.
    const head = s.test.loc.start.line
    this.stepBefore(s.loc.start.offset, line)
    this.blocks.push({ line, end: s.loc.end.line, kind: 'while', head, bodyFirst: true })
    const block = this.blocks[this.blocks.length - 1]
    const plan = this.check(s.test, 'while', head, true)
    if (plan) block.check = this.ids
    this.loops.push({ kind: 'other', line })
    this.body(s.body)
    this.loops.pop()
  }

  private foreachStatement(s: Node) {
    const line = s.loc.start.line
    const at = s.loc.start.offset
    this.stepBefore(at, line)
    const byRef = !!s.value?.byref
    // `foreach ($nums as $n)`: a hidden counter, so the arrow under nums knows which box n came from.
    let hidden: string | null = null
    let counter: string | null = null
    if (this.tracing && isVar(s.source) && isVar(s.value) && !s.key) {
      const pair = `${s.value.name}\0${s.source.name}`
      hidden = this.sharedHidden.get(pair) ?? `${HIDDEN_PREFIX}${line}_${s.loc.start.column}`
      if (!this.sharedHidden.has(pair)) {
        this.sharedHidden.set(pair, hidden)
        this.hiddenPointers.push({ label: varName(s.value), var: hidden, target: varName(s.source) })
      }
      counter = `$__ct_k${this.seq}`
      this.open(at, `${counter} = 0; `)
    }
    this.expression(s.source)
    this.ids += 1
    this.blocks.push({ line, end: s.loc.end.line, kind: 'for', id: this.ids })
    // How many items it goes over is recorded under this id.
    if (this.tracing && !byRef) this.wrapRaw(s.source, `__ct_c(${this.ids}, `, ')', 1)
    const body: Node = s.body
    const braced = body.kind === 'block'
    const bodyStart = braced ? body.loc.start.offset + (s.shortForm ? 0 : 1) : body.loc.start.offset
    if (!braced) this.brace(bodyStart, body.loc.end.offset, '{ ', ' }')
    if (hidden) this.open(bodyStart, ` __ct_h('${hidden}', ${counter}++);`)
    this.loops.push({ kind: 'foreach', line })
    if (braced) this.statements(body.children)
    else if (body.kind !== 'noop') this.statement(body)
    this.loops.pop()
    // Each pass ends with a step on the loop line, before the next item is taken (and after the last):
    // inside this loop's braces, outside any loop that ends at the same place.
    const bodyEnd = braced ? (s.shortForm ? body.loc.end.offset : body.loc.end.offset - 1) : body.loc.end.offset
    this.close(bodyEnd, ` ${this.stepCall(line)}; `, 'a', bodyStart, 0)
  }

  // ---- assignments and calls ----

  private expressionStatement(s: Node, line: number) {
    const e: Node = s.expression
    if (!this.tracing) {
      this.expression(e)
      return
    }
    if (e.kind === 'assign') {
      // `$a = $b = 0` sets both.
      const targets: TargetPlan[] = []
      let node = e
      while (node.right.kind === 'assign' && node.operator === '=' && node.right.operator === '=') {
        targets.push(this.target(node.left))
        node = node.right
      }
      const left: Node = node.left
      if (left.kind === 'offsetlookup' && !left.offset && isVar(left.what) && node.operator === '=' && !targets.length) {
        // `$stack[] = $n` adds to the end, like `stack.append(n)`.
        const value = this.expr(node.right)
        this.plans.push({ line, op: 'call', targets: [{ kind: 'name', name: varName(left.what) }], value })
        return
      }
      targets.push(this.target(left))
      const hint = isVar(left) ? varName(left) : '{closure}'
      const value = node.right.kind === 'assign' ? (this.expression(node.right), null) : this.expr(node.right, true, hint)
      const op = e.operator === '=' ? null : (AUG_OPS[e.operator] ?? null)
      this.plans.push({ line, op, targets: e.operator === '=' ? targets : [targets[0]], value })
      return
    }
    if ((e.kind === 'post' || e.kind === 'pre') && (isVar(e.what) || e.what.kind === 'offsetlookup')) {
      const target = this.target(e.what)
      this.plans.push({ line, op: e.type === '+' ? '+' : '-', targets: [target], value: one() })
      return
    }
    if (e.kind === 'call') {
      const what: Node = e.what
      // `array_push($stack, $n)` changes $stack, and `$queue->enqueue($n)` changes $queue: record
      // what each was given, so $n lights up.
      if (what.kind === 'name' && MUTATORS.has(String(what.name).toLowerCase()) && isVar(e.arguments[0])) {
        const value = this.expr(e, false)
        this.plans.push({ line, op: 'call', targets: [{ kind: 'name', name: varName(e.arguments[0]) }], value })
        return
      }
      if ((what.kind === 'propertylookup' || what.kind === 'nullsafepropertylookup') && isVar(what.what) && what.what.name !== 'this') {
        const value = this.expr(e, false)
        this.plans.push({ line, op: 'call', targets: [{ kind: 'name', name: varName(what.what) }], value })
        return
      }
    }
    this.expression(e)
  }

  private target(n: Node): TargetPlan {
    if (isVar(n)) return { kind: 'name', name: varName(n) }
    if (n.kind === 'list' || n.kind === 'array') {
      return {
        kind: 'seq',
        items: (n.items as (Node | null)[]).map((e) => (e && e.kind === 'entry' && !e.key ? this.target(e.value) : { kind: 'other' })),
      }
    }
    if (n.kind === 'offsetlookup' && isVar(n.what) && n.offset) {
      // The key is read even though the item is written: record it too.
      const key = this.expr(n.offset)
      return { kind: 'item', name: varName(n.what), key, text: this.text(n) }
    }
    if (n.kind === 'propertylookup' && isVar(n.what) && n.what.name !== 'this' && n.offset?.kind === 'identifier') {
      const key: ExprPlan = { kind: 'const', text: n.offset.name, value: [`'${n.offset.name}'`, null] }
      return { kind: 'item', name: varName(n.what), key, text: this.text(n) }
    }
    this.keysOf(n)
    return { kind: 'other' }
  }

  /** In code that names a place (`$grid[$r][$c]`), only the keys are values that can be recorded. */
  private keysOf(n: Node | null) {
    if (!n) return
    if (n.kind === 'offsetlookup') {
      this.keysOf(n.what)
      if (n.offset) this.expression(n.offset)
    } else if (n.kind === 'propertylookup' || n.kind === 'nullsafepropertylookup' || n.kind === 'staticlookup') {
      this.keysOf(n.what)
    } else if (n.kind === 'list' || n.kind === 'array') {
      for (const e of n.items) if (e?.kind === 'entry') this.keysOf(e.value)
    }
  }

  /** A plan for code that already ran by the time anything could record it (a for loop's head): constants only. */
  private planOnly(n: Node): ExprPlan | null {
    if (n.kind === 'number') return { kind: 'const', text: this.text(n), value: [String(n.value), Number(n.value)] }
    return null
  }

  // ---- expressions ----

  /** Wraps a node's text in two pieces: `before` its start and `after` its end. */
  private wrapRaw(n: Node, before: string, after: string, layer = 0) {
    const start = n.loc.start.offset
    const end = this.end(n)
    this.open(start, before, 'c', end, layer)
    this.close(end, after, 'c', start, layer)
  }

  /** Visits an expression without recording it: only the functions inside it are rewritten. */
  private expression(n: Node | null | undefined, nameHint = '{closure}') {
    if (!n || typeof n !== 'object') return
    switch (n.kind) {
      case 'closure': {
        const captured = (n.uses as Node[]).map((u) => varName(u))
        this.functionBody(n, nameHint, false, captured)
        return
      }
      case 'arrowfunc':
        this.arrowFunction(n, nameHint)
        return
      case 'class':
        this.classBody(n)
        return
      case 'assign':
        this.keysOf(n.left)
        this.expression(n.right, isVar(n.left) ? varName(n.left) : '{closure}')
        return
      case 'parameter':
      case 'property':
      case 'constant':
      case 'classconstant':
        // Default values must stay constant expressions.
        return
    }
    for (const key of Object.keys(n)) {
      if (key === 'loc') continue
      const v = n[key]
      if (!v || typeof v !== 'object') continue
      if (Array.isArray(v)) v.forEach((c) => c && typeof c.kind === 'string' && this.expression(c))
      else if (typeof v.kind === 'string') this.expression(v)
    }
  }

  /** Whether an argument at position `i` of this call may be passed by reference (and so must stay unwrapped). */
  private refArg(call: Node, i: number): boolean {
    const arg: Node = call.arguments[i]
    if (!arg || !['variable', 'offsetlookup', 'propertylookup', 'staticlookup', 'nullsafepropertylookup'].includes(arg.kind)) return false
    const what: Node = call.what
    let name: string | null = null
    if (what.kind === 'name') name = String(what.name).toLowerCase().replace(/^\\/, '')
    else if (what.offset?.kind === 'identifier') name = String(what.offset.name).toLowerCase()
    else return true // `$f($x)`: who knows
    const known = BY_REF[name] ?? this.byRef.get(name)
    return !!known && (known.includes(-1) || known.includes(i))
  }

  /** Records a call's arguments; returns their plans. */
  private args(call: Node): ExprPlan[] {
    const plans: ExprPlan[] = []
    ;(call.arguments as Node[]).forEach((a, i) => {
      if (a.kind === 'variadic' || a.kind === 'namedargument' || a.kind === 'variadicplaceholder' || this.refArg(call, i)) {
        this.expression(a)
        return
      }
      const plan = this.expr(a)
      if (plan) plans.push(plan)
    })
    return plans
  }

  /**
   * Wrap `n` as `__ct_r(id, n)` so its value is recorded; returns its plan.
   * `receiver` false leaves the object of a method call unrecorded (the `$queue` of `$queue->enqueue($n)`, which is the target).
   */
  private expr(n: Node, receiver = true, nameHint = '{closure}'): ExprPlan | null {
    if (!this.tracing) {
      this.expression(n, nameHint)
      return null
    }
    const text = this.text(n)
    switch (n.kind) {
      case 'number':
        return { kind: 'const', text, value: [String(n.value), Number(n.value)] }
      case 'string':
        return { kind: 'const', text, value: [phpQuote(String(n.value)), null] }
      case 'boolean':
        return { kind: 'const', text, value: [n.value ? 'true' : 'false', null] }
      case 'nullkeyword':
        return { kind: 'const', text, value: ['null', null] }
      case 'closure':
      case 'arrowfunc':
      case 'class':
        this.expression(n, nameHint)
        return null
    }
    if ((n.kind === 'array' && n.items.length && n.items.some((e: Node | null) => e?.key)) || n.kind === 'new' || n.kind === 'name') {
      // `['x' => 1]` and `new SplStack()` read no variables: a constant, not a source.
      if (isLiteral(n)) return { kind: 'const', text, value: [text, null] }
    }
    let plan: ExprPlan
    if (isVar(n)) {
      plan = { kind: 'name', name: varName(n), text }
    } else if (n.kind === 'offsetlookup' && n.offset) {
      const name = isVar(n.what) ? varName(n.what) : null
      const of = name === null ? this.expr(n.what) : null
      const key = this.expr(n.offset)
      plan = { kind: 'sub', name, of, key, text }
    } else if (n.kind === 'propertylookup' && n.offset?.kind === 'identifier' && n.what.kind !== 'variable') {
      plan = { kind: 'sub', name: null, of: this.expr(n.what), key: { kind: 'const', text: n.offset.name, value: [`'${n.offset.name}'`, null] }, text }
    } else if (n.kind === 'propertylookup' && n.offset?.kind === 'identifier' && isVar(n.what)) {
      plan = { kind: 'sub', name: varName(n.what), of: null, key: { kind: 'const', text: n.offset.name, value: [`'${n.offset.name}'`, null] }, text }
    } else if (n.kind === 'bin' && n.type === '??' && n.left.kind === 'offsetlookup' && isVar(n.left.what) && n.left.offset && isLiteral(n.right)) {
      // `$counts[$c] ?? 0` is Python's `counts.get(c, 0)`: a read of counts[c], with the default when
      // it's missing. The read itself stays unwrapped, or PHP would warn about a missing key.
      const key = this.expr(n.left.offset)
      plan = { kind: 'sub', name: varName(n.left.what), of: null, key, text }
    } else if (n.kind === 'bin' && n.type === '??') {
      this.keysOf(n.left)
      plan = { kind: 'other', parts: [this.expr(n.right)].filter(Boolean) as ExprPlan[], text }
    } else if (n.kind === 'bin' && ARITHMETIC.has(n.type)) {
      const left = this.expr(n.left)
      const right = this.expr(n.right)
      plan = { kind: 'bin', op: n.type, left, right, text }
    } else if (n.kind === 'unary' && ['-', '+', '!', '~'].includes(n.type)) {
      plan = { kind: 'unary', op: n.type, operand: this.expr(n.what), text }
    } else if (
      n.kind === 'array' &&
      n.items.length <= MAX_SEQ_PARTS &&
      n.items.every((e: Node | null) => e?.kind === 'entry' && !e.key && !e.byRef && !e.unpack)
    ) {
      // Itemized so `[$a, $b] = [$b, $a + $b]` can pair each target with its value.
      const items = (n.items as Node[]).map((e) => this.expr(e.value))
      plan = { kind: 'seq', items, text }
    } else if (n.kind === 'isset' || n.kind === 'empty') {
      // `isset($seen[$x])` reads seen[x]; what's inside must stay a plain variable, so only its key is recorded.
      const vars: Node[] = n.kind === 'isset' ? n.variables : [n.expression]
      const parts: ExprPlan[] = []
      for (const v of vars) {
        if (v.kind === 'offsetlookup' && isVar(v.what) && v.offset) {
          parts.push({ kind: 'sub', name: varName(v.what), of: null, key: this.expr(v.offset), text: this.text(v) })
        } else if (isVar(v)) parts.push({ kind: 'name', name: varName(v), text: this.text(v) })
        else this.keysOf(v)
      }
      plan = { kind: 'other', parts, text }
    } else {
      // Calls, comparisons and the like are one part each, but the values they read are
      // recorded too, so they still light up as sources.
      let parts: (ExprPlan | null)[] = []
      if (n.kind === 'call') {
        const what: Node = n.what
        const isMethod = what.kind === 'propertylookup' || what.kind === 'nullsafepropertylookup'
        // What a method is called on is read too (not `$this`, which isn't data here).
        if (isMethod && receiver && !isVar(what.what, 'this')) parts.push(this.expr(what.what))
        else if (isMethod || what.kind === 'staticlookup') this.keysOf(what.what)
        else if (what.kind !== 'name') this.expression(what)
        parts.push(...this.args(n))
      } else if (n.kind === 'new') {
        if (n.what.kind === 'class') this.expression(n.what)
        parts.push(...this.args(n))
      } else if (n.kind === 'array') {
        for (const e of n.items as (Node | null)[]) {
          if (!e) continue
          if (e.kind !== 'entry' || e.byRef) {
            this.expression(e)
            continue
          }
          if (e.key) parts.push(this.expr(e.key))
          parts.push(this.expr(e.value))
        }
      } else if (n.kind === 'bin' && n.type === 'instanceof') {
        // The right side is a class name (or a variable holding one), not a value to record.
        parts = [this.expr(n.left)]
        if (n.right.kind !== 'name') this.expression(n.right)
      } else if (n.kind === 'bin') {
        parts = [this.expr(n.left), this.expr(n.right)]
      } else if (n.kind === 'retif') {
        parts = [this.expr(n.test), n.trueExpr ? this.expr(n.trueExpr) : null, this.expr(n.falseExpr)]
      } else if (n.kind === 'cast' || n.kind === 'clone' || n.kind === 'print') {
        parts = [this.expr(n.expr ?? n.what ?? n.expression)]
      } else if (n.kind === 'match') {
        parts = [this.expr(n.cond)]
        for (const arm of n.arms as Node[]) {
          ;(arm.conds ?? []).forEach((c: Node) => this.expression(c))
          this.expression(arm.body)
        }
      } else if (n.kind === 'encapsed') {
        // "Hi $name": the variables inside can't be wrapped, but they still count as read.
        for (const part of n.value as Node[]) {
          const e: Node = part.expression
          if (isVar(e)) parts.push({ kind: 'name', name: varName(e), text: this.text(e) })
        }
      } else if (n.kind === 'staticlookup' || n.kind === 'propertylookup' || n.kind === 'nullsafepropertylookup') {
        this.keysOf(n)
      } else {
        this.expression(n)
      }
      plan = { kind: 'other', parts: parts.filter(Boolean) as ExprPlan[], text }
    }
    this.ids += 1
    plan.id = this.ids
    Object.assign(plan, this.span(n))
    this.wrapRaw(n, `__ct_r(${this.ids}, `, ')')
    return plan
  }
}

/** The `1` that `$i++` adds, as a part. */
const one = (): ExprPlan => ({ kind: 'const', text: '1', value: ['1', 1] })

/** A PHP single-quoted string literal. */
export const phpString = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`

/** A string as the tracer shows string values: 'like this'. */
const phpQuote = (s: string) => phpString(s)

/**
 * Integer variables used as indexes into arrays: any `$xs[$i]`, the `$i` of
 * `for ($i = 0; $i < count($xs); $i++)`, and the key of `foreach ($xs as $i => $x)`.
 */
function indexPointers(program: Node): PointerSpec[] {
  const found = new Set<string>()
  walk(program, (n) => {
    if (n.kind === 'offsetlookup' && isVar(n.what) && isVar(n.offset)) {
      found.add(`$${n.offset.name}\0$${n.what.name}`)
    } else if (n.kind === 'for' && n.test.length === 1 && n.test[0].kind === 'bin' && ['<', '<='].includes(n.test[0].type)) {
      const { left, right } = n.test[0]
      if (isVar(left) && right.kind === 'call' && right.what.kind === 'name' && ['count', 'strlen', 'sizeof'].includes(right.what.name) && isVar(right.arguments[0])) {
        found.add(`$${left.name}\0$${right.arguments[0].name}`)
      }
    } else if (n.kind === 'foreach' && isVar(n.source) && isVar(n.key)) {
      found.add(`$${n.key.name}\0$${n.source.name}`)
    }
  })
  return [...found].sort().map((pair) => {
    const [v, target] = pair.split('\0')
    return { label: v, var: v, target }
  })
}

/** `$grid[$r][$c]` with plain names: the cell (r, c) of a grid or table that the code looks at. */
function cellPointers(program: Node): CellSpec[] {
  const found = new Set<string>()
  walk(program, (n) => {
    const o = n.what
    if (n.kind === 'offsetlookup' && isVar(n.offset) && o?.kind === 'offsetlookup' && isVar(o.what) && isVar(o.offset)) {
      found.add(`$${o.offset.name}\0$${n.offset.name}\0$${o.what.name}`)
    }
  })
  return [...found].sort().map((key) => {
    const [row, col, target] = key.split('\0')
    return { row, col, target }
  })
}

/** `foreach ($nums as $n)` and `foreach ($nums as $i => $n)`: which array each step's `$n` comes from. */
function loopPlans(program: Node, source: string): LoopPlan[] {
  const loops: LoopPlan[] = []
  walk(program, (n) => {
    if (n.kind !== 'foreach' || !isVar(n.source) || !isVar(n.value)) return
    if (n.key && !isVar(n.key)) return
    const { start, end } = n.source.loc
    const sameLine = start.line === end.line
    loops.push({
      item: `$${n.value.name}`,
      over: `$${n.source.name}`,
      index: n.key ? `$${n.key.name}` : null,
      ...(sameLine && { line: start.line, start: start.column + 1, end: end.column + 1 }),
      line: n.loc.start.line,
    })
  })
  void source
  return loops
}
