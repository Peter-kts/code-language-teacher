// Reads practice-report.md, the file `npm run score` writes in a practice repo (practice-tasks/score.mjs).

export interface Check {
  ok: boolean
  label: string
  /** What failed: test names, compiler messages, lines of code. */
  details: string[]
  /** What to do about it, when it didn't pass. */
  advice: string
}

export interface Report {
  /** The repo's name, such as task-1-bug. */
  task: string
  checks: Check[]
  passed: number
  diff: string
}

// Matched on how a check's label starts. The labels are written in practice-tasks/score.mjs.
const ADVICE: [string, string][] = [
  ['All tests pass', 'Fix these first. A failing test is the first thing a reviewer sees.'],
  ['No original test', 'Put the original tests back. If one really had to change, be ready to say why.'],
  ['Types check', 'Run "npm run typecheck" and fix what it lists.'],
  ['At least one new test', 'Your new tests also pass without your change, so they do not prove anything yet. Write one that fails on the old code.'],
  ['At least', 'Add tests for the edge cases in the ticket, not only the normal case.'],
  ['No new "any"', 'Give these a real type. Loose types hide bugs, and reviewers look for them.'],
  ['Extra checks', 'These are cases the ticket asks for. Read their names, then handle them.'],
  ['Small change', 'This is more than the task needs. Look for renames, reformatting or extra code you can undo.'],
  ['Only src and tests', 'Undo the changes to these files unless the ticket needed them.'],
]

/** The report, or null when the text isn't one. */
export function parseReport(text: string): Report | null {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const title = lines.map((l) => /^#\s+Practice report:\s*(\S+)/.exec(l)).find(Boolean)
  if (!title) return null
  const checks: Check[] = []
  let diffStart = lines.length
  for (const [i, line] of lines.entries()) {
    if (/^##\s+Diff/.test(line)) {
      diffStart = i + 1
      break
    }
    const check = /^- (PASS|LOOK): (.*)$/.exec(line)
    if (check) {
      const ok = check[1] === 'PASS'
      checks.push({ ok, label: check[2], details: [], advice: ok ? '' : (ADVICE.find(([start]) => check[2].startsWith(start))?.[1] ?? '') })
    } else if (checks.length && line.trim()) {
      // A detail can run over several lines (a compiler message, a crash).
      checks[checks.length - 1].details.push(line.replace(/^\s*- /, '').trim())
    }
  }
  if (checks.length === 0) return null
  const diff = lines.slice(diffStart).filter((l) => !/^`{4}(diff)?$/.test(l)).join('\n').trim()
  return { task: title[1], checks, passed: checks.filter((c) => c.ok).length, diff }
}

/** How to color a line of a diff. */
export function diffLine(line: string): 'file' | 'hunk' | 'add' | 'remove' | 'same' {
  if (/^(diff --git|index |--- |\+\+\+ |new file|deleted file)/.test(line)) return 'file'
  if (line.startsWith('@@')) return 'hunk'
  if (line.startsWith('+')) return 'add'
  if (line.startsWith('-')) return 'remove'
  return 'same'
}
