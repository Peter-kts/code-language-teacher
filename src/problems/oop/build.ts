import type { Language } from '../../types'
import type { ConceptGroup, Difficulty, Problem, TestCase, Text } from '../problems'
import { phpRun } from './phpRun'
import { OOP_SYNTAX } from './syntax'

// Helpers the object-oriented problems are built with (index.ts, army.ts).
//
// Starters and worked answers are real .py, .js and .php files in ./code, loaded as text.
// The tests' code is written in Python and JavaScript; PHP's is made from the JavaScript by
// phpRun (see there), except for the few checks that pass their own.

const files = import.meta.glob<string>('./code/**/*', { query: '?raw', import: 'default', eager: true })

/** The text of ./code/<name>; a missing file is a mistake in this module, so it throws. */
export const file = (name: string): string => {
  const text = files[`./code/${name}`]
  if (text === undefined) throw new Error(`oop: no file code/${name}`)
  return text
}
export const both = (name: string): Record<Language, string> => ({ python: file(`${name}.py`), javascript: file(`${name}.js`), php: file(`${name}.php`) })

/** A check written for each language: a function body that returns what to compare. */
export const check = (name: string, python: string, javascript: string, expected: unknown, php = phpRun(javascript)): TestCase => ({
  name,
  args: [],
  run: { python, javascript, php },
  expected,
})

/**
 * A check that something is refused: runs `setup`, tries `act`, and gives back "error" or
 * "no error" as `err`. `then` (default `return err`) can also look at what changed.
 */
export const refused = (
  name: string,
  python: { setup: string; act: string; then?: string },
  javascript: { setup: string; act: string; then?: string },
  expected: unknown = 'error',
): TestCase =>
  check(
    name,
    `${python.setup}\ntry:\n    ${python.act}\n    err = "no error"\nexcept Exception:\n    err = "error"\n${python.then ?? 'return err'}`,
    `${javascript.setup}\nlet err = "no error"\ntry {\n  ${javascript.act}\n} catch (e) {\n  err = "error"\n}\n${javascript.then ?? 'return err'}`,
    expected,
    `${phpRun(javascript.setup)}\n$err = "no error";\ntry {\n    ${phpRun(javascript.act)}\n} catch (Throwable $e) {\n    $err = "error";\n}\n${phpRun(javascript.then ?? 'return err')}`.trimStart(),
  )

export type OopInput = Omit<Problem, 'track' | 'starters' | 'answer' | 'concepts' | 'functionName' | 'group' | 'difficulty'> & {
  /** The classes the tests use, comma-separated (the same names in every language). */
  classes: string
  starters: Record<Language, string>
  answer?: Record<Language, string>
  concepts: Record<Language, string[]>
}

export const make = (group: ConceptGroup, difficulty: Difficulty) => (p: OopInput): Problem => {
  const { classes, ...rest } = p
  return { ...rest, group, difficulty, track: 'oop', functionName: classes, kind: p.kind ?? 'build', syntax: OOP_SYNTAX[p.id] }
}
export const warmup = make('oop-warmup', 'Warm-up')
export const easy = make('oop-easy', 'Easy')
export const medium = make('oop-medium', 'Medium')
export const port = make('oop-port', 'Medium')

/** A Python, a JavaScript and a PHP version of a sentence (camelCase names, $this->, true and null...). */
export const t = (python: string, javascript: string, php: string): Text => ({ python, javascript, php })

// ---------- Problems built up one step at a time (the port, the army) ----------

const ext = { python: 'py', javascript: 'js', php: 'php' } as const
/** Blank lines between classes: two in Python (its style guide), one in JavaScript and PHP. */
const gap = { python: '\n\n\n', javascript: '\n\n', php: '\n\n' } as const
const mark = { python: '#', javascript: '//', php: '//' } as const
/** Lines switched off as comments, for the learner to switch back on (Ctrl+/) once their class exists. */
export const commentOut = (code: string, language: Language) =>
  code
    .trim()
    .split('\n')
    .map((line) => (line.trim() ? `${mark[language]} ${line}` : mark[language]))
    .join('\n')
/**
 * The worked pieces (given), then the step's example lines. A starter also has `stub`: comments
 * saying what to write from scratch, with the example lines switched off until it's written.
 */
export const stepCode = (dir: string, language: Language, given: string[], stub: string | null, example: string) => {
  const pieces = given.map((p) => file(`${dir}/${p}.${ext[language]}`).trimEnd())
  const lines = file(`${dir}/${example}.example.${ext[language]}`)
  // The pieces are kept without PHP's opening tag, so they can be put together in any order.
  const open = language === 'php' ? '<?php\n' : ''
  if (!stub) return open + pieces.join(gap[language]) + '\n' + lines
  const tryIt = `${mark[language]} Try it: once your class is written, select these lines and press Ctrl+/ to switch them on.`
  return open + [...pieces, file(`${dir}/${stub}.stub.${ext[language]}`).trimEnd()].join(gap[language]) + gap[language] + '\n' + tryIt + '\n' + commentOut(lines, language) + '\n'
}
export const LANGUAGES: Language[] = ['python', 'javascript', 'php']
export const perLanguage = (make: (language: Language) => string) => Object.fromEntries(LANGUAGES.map((l) => [l, make(l)])) as Record<Language, string>
/** A step's starter: the given pieces, the stub to write, and the example lines switched off. */
export const stepStarter = (dir: string, given: string[], stub: string, example = stub) => perLanguage((l) => stepCode(dir, l, given, stub, example))
/** A step's worked answer: the pieces up to this step, then the example lines. */
export const stepAnswer = (dir: string, upTo: string[], example: string) => perLanguage((l) => stepCode(dir, l, upTo, null, example))
