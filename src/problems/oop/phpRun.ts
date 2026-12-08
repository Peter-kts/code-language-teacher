// The object tests' code is written once in JavaScript, and most of it is the same small shapes:
// make objects, call methods, return what came back. This turns that JavaScript into the PHP
// version, so the three languages can't drift apart. The few checks that use something only
// JavaScript has (typeof, .map, template strings) give their PHP by hand instead.
//
// What it handles:
//   const a = new Ship("A")         ->  $a = new Ship("A");
//   a.add("C1"); a.manifest         ->  $a->add("C1"); $a->manifest
//   Ship.built                      ->  Ship::$built         (a capitalized name is a class)
//   new Truck(10).codes()           ->  (new Truck(10))->codes()
//   for (const c of ["A", "B"]) x   ->  foreach (["A", "B"] as $c) x;
// It leaves strings alone and adds a ; to each line that needs one.

type Token = { kind: 'string' | 'word' | 'number' | 'space' | 'punct'; text: string }

const KEYWORDS = new Set(['return', 'new', 'true', 'false', 'null', 'instanceof'])

function tokenize(code: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  while (i < code.length) {
    const c = code[i]
    if (c === '"' || c === "'") {
      let j = i + 1
      while (j < code.length && code[j] !== c) j += code[j] === '\\' ? 2 : 1
      tokens.push({ kind: 'string', text: code.slice(i, j + 1) })
      i = j + 1
    } else if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_]\w*/.exec(code.slice(i))![0]
      tokens.push({ kind: 'word', text: m })
      i += m.length
    } else if (/\d/.test(c)) {
      const m = /^\d+(\.\d+)?/.exec(code.slice(i))![0]
      tokens.push({ kind: 'number', text: m })
      i += m.length
    } else if (/\s/.test(c)) {
      const m = /^\s+/.exec(code.slice(i))![0]
      tokens.push({ kind: 'space', text: m })
      i += m.length
    } else {
      const m = /^(===|!==|==|!=|<=|>=|&&|\|\||\+=|-=|=>)/.exec(code.slice(i))?.[0] ?? c
      tokens.push({ kind: 'punct', text: m })
      i += m.length
    }
  }
  return tokens
}

/** The index of the bracket that closes the one at `open`. */
function closing(tokens: Token[], open: number): number {
  const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}' }
  const close = pairs[tokens[open].text]
  let depth = 0
  for (let i = open; i < tokens.length; i++) {
    if (tokens[i].text === tokens[open].text) depth++
    else if (tokens[i].text === close && --depth === 0) return i
  }
  throw new Error(`phpRun: no closing ${close}`)
}

const isClass = (word: string) => /^[A-Z]/.test(word)

function translate(tokens: Token[]): string {
  let out = ''
  let i = 0
  const next = (from: number) => {
    let j = from
    while (j < tokens.length && tokens[j].kind === 'space') j++
    return j
  }
  while (i < tokens.length) {
    const tok = tokens[i]
    // const / let: PHP variables need no declaring.
    if (tok.kind === 'word' && (tok.text === 'const' || tok.text === 'let')) {
      i = next(i + 1)
      continue
    }
    // for (const x of list) body  ->  foreach (list as $x) body
    if (tok.kind === 'word' && tok.text === 'for') {
      const open = next(i + 1)
      const close = closing(tokens, open)
      let j = next(open + 1)
      if (tokens[j].text === 'const' || tokens[j].text === 'let') j = next(j + 1)
      const name = tokens[j].text
      const of = next(j + 1)
      if (tokens[of].text !== 'of') throw new Error('phpRun: only for...of loops are translated')
      out += `foreach (${translate(tokens.slice(next(of + 1), close))} as $${name})`
      i = close + 1
      continue
    }
    // new X(...) followed by a method call or a property needs brackets around it.
    if (tok.kind === 'word' && tok.text === 'new') {
      const cls = next(i + 1)
      const open = next(cls + 1)
      if (tokens[open]?.text === '(') {
        const close = closing(tokens, open)
        const made = `new ${tokens[cls].text}(${translate(tokens.slice(open + 1, close))})`
        const after = next(close + 1)
        out += tokens[after]?.text === '.' ? `(${made})` : made
        i = close + 1
        continue
      }
    }
    if (tok.kind === 'punct' && tok.text === '.') {
      const name = tokens[i + 1]
      const before = tokens[i - 1]
      if (before?.kind === 'word' && isClass(before.text)) {
        // A class's own field or method: Ship.built -> Ship::$built, Ship.make() -> Ship::make()
        const call = tokens[next(i + 2)]?.text === '('
        out += call ? `::${name.text}` : `::$${name.text}`
      } else {
        out += `->${name.text}`
      }
      i += 2
      continue
    }
    if (tok.kind === 'word' && !KEYWORDS.has(tok.text) && !isClass(tok.text)) {
      const call = tokens[next(i + 1)]?.text === '('
      out += call ? tok.text : `$${tok.text}`
      i++
      continue
    }
    out += tok.text
    i++
  }
  return out
}

/** Ends each statement with a ; the way PHP needs. */
const semicolons = (code: string) =>
  code
    .split('\n')
    .map((line) => (line.trim() === '' || /[;{}(,[]\s*$/.test(line) ? line : `${line};`))
    .join('\n')

/** The PHP version of a JavaScript test's code. */
export const phpRun = (javascript: string): string => (javascript.trim() ? semicolons(translate(tokenize(javascript))) : '')
