/// <reference lib="webworker" />
import '../php/workerShims'
import { PhpBase } from 'php-wasm/PhpBase'
import { runTests, runTraced, type PhpEngine } from '../php/runtime'
import type { TestResult, TraceResult } from '../types'
import type { WorkerRequest, WorkerResponse } from './pyodide.worker'

// The PHP twin of pyodide.worker.ts: same messages. PHP 8.4, compiled to WebAssembly (php-wasm),
// is served from public/php/ (copied there by scripts/copy-php.mjs) and loaded once, here, off the
// page's thread, so a slow loop can't freeze the editor.

const runtimeURL = new URL(`${import.meta.env.BASE_URL}php/php8.4-web.mjs`, self.location.origin).href

let out = ''
const php = new PhpBase(import(/* @vite-ignore */ runtimeURL), { version: '8.4', autoTransaction: false })
php.addEventListener('output', (e: Event) => (out += (e as CustomEvent<string[]>).detail.join('')))

/**
 * Each program runs from a clean slate. The refresh after it finishes PHP's request (its shutdown
 * functions print the result after a fatal error), and php-wasm hands over what they printed when
 * the next, empty, program runs.
 */
const engine: PhpEngine = {
  async run(code: string) {
    out = ''
    await php.run(code)
    await php.refresh()
    await php.run('<?php ')
    return out
  },
}

const ready = php.binary.then(() => self.postMessage({ type: 'ready' } satisfies WorkerResponse))

// One PHP, so requests take turns: a new edit's run waits for the one before it.
let queue: Promise<void> = Promise.resolve()

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  queue = queue.then(() => handle(event.data))
}

async function handle({ id, code, call, tests, testFor, io }: WorkerRequest) {
  let result: TraceResult
  let testResults: TestResult[] | null = null
  try {
    await ready
    result = await runTraced(engine, code, call ?? null, undefined, io)
    const name = call?.name ?? testFor
    if (result.ok && name && tests) testResults = await runTests(engine, code, name, tests, io)
  } catch (err) {
    result = { ok: false, error: { kind: 'internal', message: String(err), line: null } }
  }
  self.postMessage({ type: 'result', id, result, tests: testResults } satisfies WorkerResponse)
}
