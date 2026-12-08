import { describe, expect, it } from 'vitest'
import { nodeEngine } from '../php/nodeEngine'
import { runTests, runTraced } from '../php/runtime'
import type { RunCase, TestResult } from '../types'
import { PROBLEMS, runCases, type Problem } from './problems'
import { REFERENCES } from './reference'

// The PHP half of reference.test.ts: every worked answer passes every case and the speed test,
// every slow answer runs out of steps while still answering the small cases, and every starter
// runs without an error. PHP runs in Node with the same php-wasm build the browser loads.

const cases = (p: Problem): RunCase[] => (p.speed ? [...runCases(p.tests, 'php'), p.speed] : runCases(p.tests, 'php'))

const failures = (p: Problem, results: TestResult[]) =>
  results.flatMap((r, i) => (r.passed ? [] : [`${p.id} case ${i === p.tests.length ? 'speed' : i + 1}: ${r.error ?? `got ${r.got}`}`]))

// php-wasm is much slower than CPython or V8, so the time limit is generous here; steps are what count.
const SECONDS = 30

describe('PHP reference answers', () => {
  it('exist for every problem, with a slow version wherever there is a speed test', () => {
    const missing = PROBLEMS.filter((p) => !REFERENCES[p.id].php || (p.speed && !REFERENCES[p.id].slow?.php)).map((p) => p.id)
    expect(missing).toEqual([])
  })

  it('pass every case and the speed test, using under half the step budget', async () => {
    const out: string[] = []
    for (const p of PROBLEMS) {
      if (!REFERENCES[p.id].php) continue
      const results = await runTests(nodeEngine, REFERENCES[p.id].php, p.functionName, cases(p), p.io, SECONDS)
      out.push(...failures(p, results))
      const speed = p.speed && results[p.tests.length]
      if (speed && speed.passed && speed.steps! * 2 > p.speed!.maxSteps) out.push(`${p.id}: ${speed.steps} of ${p.speed!.maxSteps} steps`)
    }
    expect(out).toEqual([])
  }, 600_000)

  it('run out of steps when slow, while still answering the small cases', async () => {
    const out: string[] = []
    for (const p of PROBLEMS.filter((p) => p.speed && REFERENCES[p.id].slow?.php)) {
      const results = await runTests(nodeEngine, REFERENCES[p.id].slow!.php, p.functionName, cases(p), p.io, SECONDS)
      if (!results.slice(0, p.tests.length).every((r) => r.passed)) out.push(`${p.id}: the slow answer should still be right (${failures(p, results).join('; ')})`)
      if (!/^too slow/.test(results[p.tests.length].error ?? '')) out.push(`${p.id}: the slow answer should be too slow (${results[p.tests.length].error ?? 'it passed'})`)
    }
    expect(out).toEqual([])
  }, 600_000)
})

describe('PHP starters', () => {
  it('run without an error', async () => {
    const out: string[] = []
    for (const p of PROBLEMS) {
      const run = await runTraced(nodeEngine, p.starters.php, { name: p.functionName, args: p.tests[0].args }, undefined, p.io)
      const error = run.ok ? run.error : run.error
      if (error) out.push(`${p.id}: ${JSON.stringify(error)}`)
    }
    expect(out).toEqual([])
  }, 300_000)
})
