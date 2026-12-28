// Checks your work against the `start` tag and writes practice-report.md.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, cpSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const tmp = join(root, '.practice-tmp')
const { minTests, sourceLines } = JSON.parse(readFileSync(join(import.meta.dirname, 'task.json'), 'utf8'))

if (!existsSync(join(root, 'node_modules', 'vitest'))) {
  console.error('Run "npm install" first.')
  process.exit(1)
}

const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8, ...options })
  if (result.error) throw result.error
  return result
}
// A copy of git's index, so checking never changes what you have staged.
const env = { ...process.env, GIT_INDEX_FILE: join(tmp, 'index') }
const git = (...args) => {
  const result = run('git', args, { env })
  if (result.status !== 0) throw new Error(`git ${args[0]} failed: ${result.stderr}`)
  return result.stdout
}
/** Runs the tests in `cwd` and returns Map(test name -> passed). */
const runTests = (cwd, name) => {
  const out = join(tmp, `${name}.json`)
  const result = run(process.execPath, [join(root, 'node_modules/vitest/vitest.mjs'), 'run', '--root', cwd, '--reporter=json', `--outputFile=${out}`], { cwd })
  if (!existsSync(out)) throw new Error(`The tests did not run:\n${result.stdout}${result.stderr}`)
  const report = JSON.parse(readFileSync(out, 'utf8'))
  const tests = new Map()
  for (const file of report.testResults) for (const t of file.assertionResults) tests.set(t.fullName, t.status === 'passed')
  // A test file that crashes while loading reports no tests of its own.
  const broken = report.testResults.filter((f) => f.status === 'failed' && f.assertionResults.length === 0)
  return { tests, broken: broken.map((f) => f.message) }
}

rmSync(tmp, { recursive: true, force: true })
mkdirSync(tmp)
try {
  // Everything you changed since the start, committed or not.
  git('read-tree', 'start')
  git('add', '-A')
  const diff = git('diff', '--cached', 'start', '--', '.', ':!package-lock.json')
  const stats = git('diff', '--cached', '--numstat', 'start', '--', '.', ':!package-lock.json')
    .trim().split('\n').filter(Boolean).map((line) => {
      const [added, removed, file] = line.split('\t')
      return { added: Number(added) || 0, removed: Number(removed) || 0, file }
    })
  if (stats.length === 0) {
    console.log('Nothing has changed since the start yet.')
    process.exit(0)
  }

  // Three copies: the start, the start with your tests, and your work with the extra tests.
  const start = join(tmp, 'start')
  git('read-tree', 'start')
  git('checkout-index', '-a', `--prefix=${start}/`)
  const yourTests = join(tmp, 'your-tests-on-start')
  cpSync(start, yourTests, { recursive: true })
  cpSync(join(root, 'tests'), join(yourTests, 'tests'), { recursive: true })
  const extra = join(tmp, 'extra')
  cpSync(start, extra, { recursive: true })
  rmSync(join(extra, 'src'), { recursive: true })
  rmSync(join(extra, 'tests'), { recursive: true })
  cpSync(join(root, 'src'), join(extra, 'src'), { recursive: true })
  mkdirSync(join(extra, 'tests'))
  const packed = readFileSync(join(import.meta.dirname, 'extra-tests.txt'), 'utf8')
  writeFileSync(join(extra, 'tests', 'extra.test.ts'), Buffer.from(packed, 'base64'))

  const typecheck = run(process.execPath, [join(root, 'node_modules/typescript/bin/tsc')])
  const before = runTests(start, 'start')
  const now = runTests(root, 'now')
  const onStart = runTests(yourTests, 'your-tests-on-start-result')
  const extras = runTests(extra, 'extra-result')

  const original = [...before.tests.keys()]
  const added = [...now.tests.keys()].filter((name) => !before.tests.has(name))
  const catching = added.filter((name) => onStart.tests.get(name) !== true)
  const lines = (match) => stats.filter((s) => match(s.file)).reduce((sum, s) => sum + s.added + s.removed, 0)
  const src = lines((f) => f.startsWith('src/'))
  const shortcuts = diff.split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++'))
    .filter((l) => /:\s*any\b|<any>|\bas any\b|\bany\[\]|@ts-ignore|@ts-expect-error|@ts-nocheck|\bas unknown as\b/.test(l))
  const elsewhere = stats.map((s) => s.file).filter((f) => !f.startsWith('src/') && !f.startsWith('tests/'))
  const failedNow = [...now.tests].filter(([, ok]) => !ok).map(([name]) => name)
  const failedExtra = [...extras.tests].filter(([, ok]) => !ok).map(([name]) => name.replace(/^extra checks /, ''))
  const lost = original.filter((name) => !now.tests.has(name))

  const checks = [
    [failedNow.length === 0 && now.broken.length === 0, 'All tests pass', [...failedNow, ...now.broken]],
    [lost.length === 0, 'No original test was removed or renamed', lost],
    [typecheck.status === 0, 'Types check', typecheck.stdout.trim().split('\n').filter(Boolean)],
    [added.length >= minTests, `At least ${minTests} new tests (you added ${added.length})`, []],
    [catching.length > 0, `At least one new test fails on the original code (${catching.length} do)`, []],
    [shortcuts.length === 0, 'No new "any", double cast or silenced type error', shortcuts],
    [failedExtra.length === 0 && extras.broken.length === 0, `Extra checks pass (${extras.tests.size - failedExtra.length} of ${extras.tests.size})`, [...failedExtra, ...extras.broken]],
    [src <= sourceLines * 2, `Small change: ${src} source ${src === 1 ? 'line' : 'lines'} touched, about ${sourceLines} expected`, []],
    [elsewhere.length === 0, 'Only src and tests were touched', elsewhere],
  ]
  const passed = checks.filter(([ok]) => ok).length
  const text = checks.map(([ok, label, details]) =>
    [`- ${ok ? 'PASS' : 'LOOK'}: ${label}`, ...(ok ? [] : details.map((d) => `    - ${d}`))].join('\n')).join('\n')
  const fence = '`'.repeat(4)
  writeFileSync(join(root, 'practice-report.md'),
    `# Practice report: ${JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).name}\n\n${passed} of ${checks.length} checks passed.\n\n${text}\n\n## Diff\n\n${fence}diff\n${diff}${fence}\n`)
  console.log(`\n${text}\n\n${passed} of ${checks.length} checks passed. Report written to practice-report.md`)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
