import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RUBRICS } from '../../server/practice.mjs'
import { ANSWER_CRITERIA, CODE_CRITERIA, PARTS, QUESTIONS, TASKS } from './content'
import { diffLine, parseReport } from './report'
import { PRACTICE_KEY, attemptScore, average, loadPractice, savePractice, type AnswerAttempt, type PracticeData } from './store'
import { answerLength, clock, walkthroughLength } from './time'

const root = join(import.meta.dirname, '..', '..')

const REPORT = `# Practice report: task-1-bug

- PASS: All tests pass
- LOOK: Types check
  - src/service.ts(4,3): error TS2322: Type 'string'
    is not assignable to type 'number'.
- LOOK: At least one new test fails on the original code (0 do)
- LOOK: At least 2 new tests (you added 1)

## Diff

\`\`\`\`diff
diff --git a/src/service.ts b/src/service.ts
@@ -1 +1 @@
-const a = 1
+const a = 2
- LOOK: this line is code, not a check
\`\`\`\`
`

describe('reading a report', () => {
  it('reads the checks, their details and the diff', () => {
    const report = parseReport(REPORT)!
    expect(report.task).toBe('task-1-bug')
    expect(report.passed).toBe(1)
    expect(report.checks.map((c) => c.ok)).toEqual([true, false, false, false])
    expect(report.checks[1].details).toEqual(["src/service.ts(4,3): error TS2322: Type 'string'", "is not assignable to type 'number'."])
    expect(report.diff.startsWith('diff --git')).toBe(true)
    expect(report.diff.endsWith('not a check')).toBe(true)
  })

  it('reads a report saved with Windows line endings', () => {
    expect(parseReport(REPORT.replaceAll('\n', '\r\n'))).toEqual(parseReport(REPORT))
  })

  it('gives each failed check its own advice', () => {
    const [passed, types, provesNothing, tooFew] = parseReport(REPORT)!.checks
    expect(passed.advice).toBe('')
    expect(types.advice).toContain('npm run typecheck')
    expect(provesNothing.advice).toContain('fails on the old code')
    expect(tooFew.advice).toContain('edge cases')
  })

  it.each([
    ['', 'nothing'],
    ['# My notes\n- PASS: lunch', 'some other file'],
    ['# Practice report: task-1-bug\n', 'a report with no checks'],
  ])('says no to %j', (text) => {
    expect(parseReport(text)).toBeNull()
  })

  it('has advice for every check the score script can print', () => {
    const script = readFileSync(join(root, 'practice-tasks', 'score.mjs'), 'utf8')
    const labels = [...script.matchAll(/^ {4}\[.*?, (['`"])(.+?)\1, /gm)].map((m) => m[2].replace(/\$\{[^}]*\}/g, '2'))
    expect(labels.length).toBeGreaterThanOrEqual(9)
    const report = parseReport(`# Practice report: x\n${labels.map((l) => `- LOOK: ${l}`).join('\n')}`)!
    expect(report.checks.filter((c) => !c.advice).map((c) => c.label)).toEqual([])
  })

  it('colors a diff', () => {
    expect(['+++ b/a.ts', '@@ -1 +1 @@', '+x', '-x', ' x'].map(diffLine)).toEqual(['file', 'hunk', 'add', 'remove', 'same'])
  })
})

describe('what is remembered', () => {
  const attempt = (id: string, extra: Partial<AnswerAttempt> = {}): AnswerAttempt => ({
    id,
    at: '2026-01-01T00:00:00Z',
    kind: 'answer',
    topic: 't',
    question: 'q',
    seconds: 80,
    said: '',
    self: {},
    ...extra,
  })
  const memory = (room = Infinity) => {
    const box: { value: string | null } = { value: null }
    return {
      box,
      getItem: () => box.value,
      setItem: (key: string, value: string) => {
        expect(key).toBe(PRACTICE_KEY)
        if (value.length > room) throw new Error('QuotaExceededError')
        box.value = value
      },
    }
  }

  it('comes back as it was saved', () => {
    const storage = memory()
    const data: PracticeData = { attempts: [attempt('a')], facts: 'facts', started: { 'task-1-bug': 5 } }
    savePractice(data, storage)
    expect(loadPractice(storage)).toEqual(data)
  })

  it('starts empty when what was saved is broken, and skips broken attempts', () => {
    const empty = { attempts: [], facts: '', started: {} }
    expect(loadPractice({ getItem: () => '{oops' })).toEqual(empty)
    expect(loadPractice({ getItem: () => 'null' })).toEqual(empty)
    const mixed = JSON.stringify({ attempts: [null, { id: 1 }, attempt('a')], facts: 3 })
    expect(loadPractice({ getItem: () => mixed })).toEqual({ ...empty, attempts: [attempt('a')] })
  })

  it('drops the oldest attempts when the browser is full', () => {
    const storage = memory(2000)
    savePractice({ attempts: Array.from({ length: 40 }, (_, i) => attempt(`n${i}`)), facts: 'keep', started: {} }, storage)
    const { attempts, facts } = loadPractice(storage)
    expect(attempts.length).toBeGreaterThan(0)
    expect(attempts.length).toBeLessThan(40)
    expect(attempts[0].id).toBe('n0')
    expect(facts).toBe('keep')
  })

  it('gives up quietly when storage is blocked', () => {
    expect(() => savePractice({ attempts: [attempt('a')], facts: '', started: {} }, memory(0))).not.toThrow()
  })

  it("scores with Claude's rows first, then your own, leaving out rows nobody could judge", () => {
    expect(average([4, 2, 0])).toBe(3)
    expect(average([0])).toBeNull()
    expect(attemptScore(attempt('a'))).toBeNull()
    const own = attempt('a', { self: { Depth: 3 } })
    expect(attemptScore(own)).toEqual({ value: 3, by: 'you' })
    const feedback = { scores: [{ name: 'Depth', score: 2, why: '', quote: '' }], strength: '', fix: '', claims: [], questions: [] }
    expect(attemptScore({ ...own, feedback })).toEqual({ value: 2, by: 'Claude' })
  })
})

describe('times', () => {
  it('writes a clock', () => {
    expect([0, 9.9, 60, 95, 600].map(clock)).toEqual(['0:00', '0:09', '1:00', '1:35', '10:00'])
  })
  it('says what a length means', () => {
    expect(answerLength(45)).toContain('Under a minute')
    expect(answerLength(80)).toContain('Right in')
    expect(answerLength(120)).toContain('Over 90')
    expect(walkthroughLength(100)).toContain('Under 2 minutes')
    expect(walkthroughLength(200)).toContain('Right in')
    expect(walkthroughLength(240)).toContain('4 minute limit')
  })
})

describe('content', () => {
  it('scores the same rows on screen and on the server', () => {
    const names = (list: { name: string }[]) => list.map((c) => c.name)
    expect(names(ANSWER_CRITERIA)).toEqual(RUBRICS.answer.names)
    expect(names(CODE_CRITERIA)).toEqual(RUBRICS.code.names)
    expect(names(PARTS)).toEqual(RUBRICS.walkthrough.names)
  })

  it('has eight topics, and its walkthrough parts follow each other', () => {
    expect(QUESTIONS).toHaveLength(8)
    const ends = PARTS.map((p) => p.until)
    expect(ends).toEqual([...ends].sort((a, b) => a - b))
  })

  it.each(TASKS.map((t) => t.id))('has a project to download for %s', (id) => {
    expect(existsSync(join(root, 'public', 'practice', `${id}.zip`))).toBe(true)
    expect(existsSync(join(root, 'practice-tasks', id, 'README.md'))).toBe(true)
  })
})
