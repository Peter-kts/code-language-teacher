// What every endpoint that calls Claude shares: the key, the passcode, reading a request, explaining errors.
import Anthropic from '@anthropic-ai/sdk'
import { existsSync } from 'node:fs'
import { createHash, timingSafeEqual } from 'node:crypto'
import { join } from 'node:path'

// Load ANTHROPIC_API_KEY from a .env file in the project root, if there is one.
const envFile = join(import.meta.dirname, '..', '.env')
if (existsSync(envFile)) process.loadEnvFile(envFile)

export const MODEL = 'claude-opus-5-5'

// Trim stray spaces or newlines that sneak in when a key is pasted into a settings page.
export function apiKey() {
  return (process.env.ANTHROPIC_API_KEY ?? '').trim()
}

let client

/** The one Claude client, made on first use. Throws 'missing api key' when there is no key. */
export function claude() {
  if (!apiKey()) throw new Error('missing api key')
  client ??= new Anthropic({ apiKey: apiKey() })
  return client
}

/** Optional passcode so strangers who find the site can't spend your API credits. */
export function passcodeOk(req) {
  return !process.env.CHAT_PASSWORD || passcodeMatches(req.headers['x-chat-passcode'], process.env.CHAT_PASSWORD)
}

function passcodeMatches(given, expected) {
  if (typeof given !== 'string') return false
  // The client URI-encodes the passcode, since headers can't carry characters
  // like the narrow no-break space some keyboards insert.
  let decoded = given
  try {
    decoded = decodeURIComponent(given)
  } catch {}
  // NFKC turns look-alike spaces into plain ones, so a copied passcode still matches.
  const normalize = (v) => v.normalize('NFKC').trim()
  const digest = (v) => createHash('sha256').update(normalize(v)).digest()
  return timingSafeEqual(digest(decoded), digest(expected))
}

/** The request's JSON body. Some hosts (e.g. Vercel) parse it before the handler runs. */
export async function jsonBody(req) {
  return req.body && typeof req.body === 'object' ? req.body : JSON.parse(await readBody(req))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
      if (data.length > 200_000) reject(new Error('too large'))
    })
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

/** What went wrong with a Claude call, and what to do about it. */
export function explainError(err) {
  const detail = String(err?.error?.error?.message ?? err?.message ?? err)
  if (err instanceof Anthropic.AuthenticationError)
    return 'Anthropic rejected the API key. Check ANTHROPIC_API_KEY (in .env locally, or in Vercel → Settings → Environment Variables).'
  if (/^missing api key|could not resolve authentication/i.test(detail))
    return "The app can't see an Anthropic API key. Locally, set ANTHROPIC_API_KEY in .env and restart. On Vercel, add it under Settings → Environment Variables with Production ticked, then redeploy (new variables only apply to new deploys)."
  if (/credit balance/i.test(detail))
    return 'Your Anthropic account is out of credits. Add some under Billing at console.anthropic.com, then try again.'
  if (err instanceof Anthropic.RateLimitError) return 'Claude is rate limited right now. Try again in a moment.'
  return `Claude API error${err?.status ? ` ${err.status}` : ''}: ${detail}`
}
