// Packs each practice repo (practice-tasks/<name>) into public/practice/<name>.zip, ready to download.
// Usage: npm run practice-tasks, after changing anything in practice-tasks. Needs git and zip.
//
// The zip is a real git repo whose only commit is tagged `start`, so `npm run score` inside it can
// compare your work with the starting point.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const source = join(root, 'practice-tasks')
const tmp = mkdtempSync(join(tmpdir(), 'practice-'))

const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Practice',
  GIT_AUTHOR_EMAIL: 'practice@example.com',
  GIT_COMMITTER_NAME: 'Practice',
  GIT_COMMITTER_EMAIL: 'practice@example.com',
  GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z',
  GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z',
}

try {
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const name = entry.name
    const repo = join(tmp, name)
    cpSync(join(source, name), repo, { recursive: true, filter: (path) => !path.endsWith('node_modules') })
    cpSync(join(source, 'score.mjs'), join(repo, 'scripts', 'score.mjs'))
    // The extra checks travel encoded, so you don't read them by accident before you are done.
    const extra = readFileSync(join(source, `${name}.extra.ts`))
    writeFileSync(join(repo, 'scripts', 'extra-tests.txt'), extra.toString('base64'))

    const git = (...args) => execFileSync('git', args, { cwd: repo, env })
    git('init', '-q', '-b', 'main', '--template=')
    git('config', 'core.filemode', 'false')
    git('config', 'core.autocrlf', 'false')
    git('add', '-A')
    git('commit', '-q', '-m', 'Starting point')
    git('tag', 'start')

    const zip = join(root, 'public', 'practice', `${name}.zip`)
    rmSync(zip, { force: true })
    execFileSync('zip', ['-qrX', zip, name], { cwd: tmp })
    console.log(`public/practice/${name}.zip`)
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
