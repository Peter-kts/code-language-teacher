// Copy the PHP runtime (php-wasm's PHP 8.4 build) into public/ so the app serves it itself (no CDN).
// The runtime script finds its .wasm next to itself, so both go in the same folder.
import { cpSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const src = dirname(require.resolve('php-wasm/package.json'))
const dest = join(import.meta.dirname, '..', 'public', 'php')
const script = 'php8.4-web.mjs'
const wasm = [...new Set(readFileSync(join(src, script), 'utf8').match(/[0-9a-f]{40}\.wasm/g) ?? [])]
if (wasm.length !== 1) throw new Error(`expected one .wasm in ${script}, found ${wasm.join(', ') || 'none'}`)

mkdirSync(dest, { recursive: true })
for (const file of [script, ...wasm]) cpSync(join(src, file), join(dest, file))
console.log(`Copied the PHP runtime to ${dest}`)
