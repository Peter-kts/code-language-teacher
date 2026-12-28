import { beforeEach, describe, expect, it, vi } from 'vitest'

// The feedback endpoint, with the Anthropic SDK replaced by one canned reply.
let reply: { stop: string; text: string } | Error
const requests: any[] = []

vi.mock('@anthropic-ai/sdk', () => {
  class Anthropic {
    static AuthenticationError = class extends Error {}
    static RateLimitError = class extends Error {}
    beta = {
      messages: {
        stream(params: any) {
          requests.push(params)
          return {
            abort() {},
            finalMessage: async () => {
              if (reply instanceof Error) throw reply
              return { stop_reason: reply.stop, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: reply.text }] }
            },
          }
        },
      },
    }
  }
  return { default: Anthropic }
})

const ANSWER = ['Problem framing', 'Trade-offs', 'Depth', 'Ownership', 'Clarity in the time']
const feedback = (names: string[], quote = '') => ({
  scores: names.map((name) => ({ name, score: 3, why: 'Because.', quote })),
  strength: 's',
  fix: 'f',
  claims: [],
  questions: ['Why?'],
})

async function post(body: unknown, { method = 'POST', headers = {} as Record<string, string> } = {}) {
  const { handlePractice } = await import('../../server/practice.mjs')
  const out = { status: 0, text: '' }
  const res: any = {
    on() {},
    writeHead(status: number) {
      out.status = status
      return res
    },
    end(text = '') {
      out.text = text
    },
  }
  await handlePractice({ method, headers, body } as any, res)
  return out
}

describe('practice feedback', () => {
  beforeEach(() => {
    process.env.ANTHROPIC_API_KEY = 'sk-ant-test'
    delete process.env.CHAT_PASSWORD
    requests.length = 0
    reply = { stop: 'end_turn', text: JSON.stringify(feedback(ANSWER)) }
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('sends the answer with its question and facts, and asks for exactly our rows', async () => {
    const out = await post({ kind: 'answer', question: 'Tell us', said: 'I fixed it.', facts: 'Used MySQL', seconds: 80.4 })
    expect(out.status).toBe(200)
    expect(JSON.parse(out.text).scores.map((s: any) => s.name)).toEqual(ANSWER)
    const content = requests[0].messages[0].content
    for (const part of ['<question>\nTell us', '<said>\nI fixed it.', '<facts>\nUsed MySQL', '80 seconds']) expect(content).toContain(part)
    expect(requests[0].output_config.format.schema.properties.scores.items.properties.name.enum).toEqual(ANSWER)
  })

  it('puts rows in our order, fills in a missing one and drops an invented quote', async () => {
    const got = feedback(['Depth', 'Problem framing'])
    got.scores[0].quote = '“It took 9 seconds…”'
    got.scores[1].quote = 'something never said'
    reply = { stop: 'end_turn', text: JSON.stringify(got) }
    const { scores } = JSON.parse((await post({ kind: 'answer', said: 'So, it took 9 seconds to load.' })).text)
    expect(scores.map((s: any) => s.name)).toEqual(ANSWER)
    expect(scores[0].quote).toBe('')
    expect(scores[2].quote).toContain('9 seconds')
    expect(scores[1].score).toBe(0)
  })

  it('scores follow-ups one row per question', async () => {
    reply = { stop: 'end_turn', text: JSON.stringify(feedback(['Question 1', 'Question 2'])) }
    const out = await post({ kind: 'followups', questions: ['Why A?', ' ', 'Why B?'], said: '1. Because' })
    expect(JSON.parse(out.text).scores).toHaveLength(2)
    expect(requests[0].messages[0].content).toContain('2. Why B?')
  })

  it('leaves personal facts out of a code review', async () => {
    reply = { stop: 'end_turn', text: JSON.stringify(feedback(['Root cause'])) }
    await post({ kind: 'code', report: '# Practice report', facts: 'private' })
    expect(requests[0].messages[0].content).not.toContain('private')
  })

  it.each([
    [{ kind: 'nope', said: 'x' }, 400],
    [{ kind: 'toString', said: 'x' }, 400],
    [null, 400],
    [{ kind: 'answer', said: '   ' }, 400],
    [{ kind: 'followups', said: 'x', questions: [] }, 400],
    [{ kind: 'answer', said: 'x'.repeat(12_001) }, 413],
  ])('refuses %j before calling Claude', async (body, status) => {
    expect((await post(body, { headers: {} })).status).toBe(status)
    expect(requests).toHaveLength(0)
  })

  it('only takes POST, and wants the passcode when one is set', async () => {
    expect((await post({}, { method: 'GET' })).status).toBe(405)
    process.env.CHAT_PASSWORD = 'open sesame'
    const body = { kind: 'answer', said: 'x' }
    expect((await post(body)).status).toBe(401)
    expect((await post(body, { headers: { 'x-chat-passcode': 'wrong' } })).status).toBe(401)
    expect(requests).toHaveLength(0)
    expect((await post(body, { headers: { 'x-chat-passcode': 'open%20sesame' } })).status).toBe(200)
  })

  it.each([
    [{ stop: 'refusal', text: '' }, 'declined'],
    [{ stop: 'max_tokens', text: '{"sco' }, 'incomplete'],
    [{ stop: 'end_turn', text: '{"sco' }, 'incomplete'],
    [new Error('credit balance is too low'), 'out of credits'],
  ])('explains it when Claude cannot answer', async (bad, words) => {
    reply = bad
    const out = await post({ kind: 'answer', said: 'x' })
    expect(out.status).toBe(502)
    expect(out.text).toContain(words)
  })

  it('says so when there is no key', async () => {
    process.env.ANTHROPIC_API_KEY = ''
    const out = await post({ kind: 'answer', said: 'x' })
    expect(out.status).toBe(502)
    expect(out.text).toContain('ANTHROPIC_API_KEY')
  })
})
