// The PHP the tests use: the same php-wasm build as the browser's, in its Node flavour.
import { PhpNode } from 'php-wasm/PhpNode'
import type { PhpEngine } from './runtime'

let php: PhpNode | null = null
let out = ''

/**
 * One PHP for the whole test file, refreshed after each program so nothing carries over. The
 * refresh also runs the program's shutdown functions (which print the result after a fatal
 * error), but php-wasm only hands over what they printed once something runs again, so an empty
 * program follows.
 */
export const nodeEngine: PhpEngine = {
  async run(code: string) {
    if (!php) {
      php = new PhpNode({ version: '8.4' })
      php.addEventListener('output', (e: Event) => (out += (e as CustomEvent<string[]>).detail.join('')))
      await php.binary
    }
    out = ''
    await php.run(code)
    await php.refresh()
    await php.run('<?php ')
    return out
  },
}
