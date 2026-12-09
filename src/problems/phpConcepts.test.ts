import { describe, expect, it } from 'vitest'
import { nodeEngine } from '../php/nodeEngine'
import { runTests, runTraced } from '../php/runtime'
import { cardFor } from '../syntax/cards'
import type { RunCase, TestResult } from '../types'
import { JS_CONCEPTS } from './concepts'
import { PHP_CONCEPTS } from './phpConcepts'
import { CONCEPT_GROUPS, PROBLEMS } from './problems'
import { PY_CONCEPTS } from './pyConcepts'

// The PHP concept problems run in the same php-wasm build the browser loads, in its Node flavour.

const builds = PHP_CONCEPTS.filter((p) => p.kind === 'build')
const predicts = PHP_CONCEPTS.filter((p) => p.kind === 'predict')
const failing = (results: TestResult[]) => results.flatMap((r, i) => (r.passed ? [] : [`${i + 1}: ${r.error ?? `got ${r.got}`}`]))
const cases = (p: (typeof builds)[number]) => p.tests as RunCase[]
/** CI machines can be slow; the app keeps its own 2 second limit. */
const SECONDS = 30

describe('PHP concept problems', () => {
  it('have ids of their own, a section, hints, glossary cards, and tests or an explanation', () => {
    const ids = [...PROBLEMS, ...JS_CONCEPTS, ...PY_CONCEPTS, ...PHP_CONCEPTS].map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    const groups = new Set(CONCEPT_GROUPS.map((g) => g.id))
    for (const p of PHP_CONCEPTS) {
      expect(p.track, p.id).toBe('php-concepts')
      expect(groups.has(p.group!), p.id).toBe(true)
      expect(p.hints.length, p.id).toBeGreaterThan(0)
      expect(p.starters.php, p.id).toMatch(/^<\?php\n/)
      expect(p.concepts.php.length, p.id).toBeGreaterThan(0)
      for (const id of p.concepts.php) expect(cardFor('php', id), `${p.id}: card ${id}`).toBeDefined()
      if (p.kind === 'build') {
        expect(p.tests.length, p.id).toBeGreaterThan(0)
        expect(p.tests.every((t) => t.run && t.name), p.id).toBe(true)
        for (const name of p.functionName.split(',')) expect(p.starters.php, p.id).toMatch(new RegExp(`(function|class) ${name}\\b`))
      } else {
        expect(p.explain?.length, p.id).toBeGreaterThan(0)
      }
    }
  })

  it('have starters that run without an error or a warning', async () => {
    for (const p of PHP_CONCEPTS) {
      const run = await runTraced(nodeEngine, p.starters.php)
      expect(run.ok ? run.error : run.error.message, p.id).toBe(null)
      expect(run.ok && run.truncated, p.id).toBe(false)
      if (run.ok) expect(run.console.filter((c) => c.stream !== 'stdout'), p.id).toEqual([])
    }
  }, 120_000)

  it('fail their tests until solved, and pass once solved', async () => {
    for (const p of builds) {
      expect(SOLUTIONS[p.id], p.id).toBeDefined()
      const before = await runTests(nodeEngine, p.starters.php, p.functionName, cases(p), undefined, SECONDS)
      expect(before.some((r) => !r.passed), p.id).toBe(true)
      const after = await runTests(nodeEngine, SOLUTIONS[p.id], p.functionName, cases(p), undefined, SECONDS)
      expect(failing(after), p.id).toEqual([])
    }
  }, 120_000)

  it('print what the predict explanations say', async () => {
    for (const p of predicts) {
      const run = await runTraced(nodeEngine, p.starters.php)
      if (!run.ok) throw new Error(p.id)
      expect(run.stdout, p.id).toBe(OUTPUTS[p.id])
    }
  }, 60_000)

  it('show a closure carrying what it captured', async () => {
    const run = await runTraced(nodeEngine, SOLUTIONS['php-make-counter'] + '$c = make_counter();\n$c();\n')
    if (!run.ok) throw new Error(run.error.message)
    const last = run.steps[run.steps.length - 1].vars['$c']
    expect(last).toMatchObject({ captured: { $count: { value: 1 } } })
  })
})

const OUTPUTS: Record<string, string> = {
  'php-loose-equals': 'bool(false)\nbool(true)\nbool(true)\nbool(true)\nbool(true)\nbool(true)\nbool(false)\n',
  'php-type-juggling': '10\n55\n3.5 3 1\nbool(false)\nclose enough\nint(12)\nbool(false)\nbool(true)\n',
  'php-foreach-reference': '10, 20, 30\n10, 20, 20\n10, 20, 30\n',
  'php-copy-vs-share': '[1,2] [1,2,3]\n["pen"]\n["pen"] ["pen","cup"]\nbool(true)\nbool(false)\n',
  'php-array-keys': '3\n[1,"01",""]\n{"1":"true","01":"leading zero","":"null"}\n[5,6]\n',
  'php-isset-empty': 'bool(false)\nbool(true)\nbool(true)\nbool(true)\nno nick\nno email\n',
  'php-strpos-zero': 'no apple?\nfound pie\nfound apple, really\nbool(true)\nbool(false)\n',
  'php-sort-traps': 'bool(true)\n[1,2,3]\n[25,30]\n{"Ada":25,"Bo":30}\n{"1":2,"3":4}\n[2,4]\n',
  'php-closure-use': '20 40 20\n1 1 0\n',
  'php-scope-static': 'no greeting here\n3\nhi\n',
  'php-shallow-clone': '0 300\nbool(true)\n',
}

// One worked answer per build problem, to check the tests agree with the statement.
const SOLUTIONS: Record<string, string> = {
  'php-map-filter': `<?php
function my_map(callable $fn, array $items): array {
    $out = [];
    foreach ($items as $item) $out[] = $fn($item);
    return $out;
}

function my_filter(array $items, callable $fn): array {
    $out = [];
    foreach ($items as $item) {
        if ($fn($item)) $out[] = $item;
    }
    return $out;
}
`,
  'php-reduce': `<?php
function my_reduce(array $items, callable $fn, $initial = null) {
    $carry = $initial;
    foreach ($items as $item) $carry = $fn($carry, $item);
    return $carry;
}
`,
  'php-flatten': `<?php
function flatten(array $nested): array {
    $out = [];
    foreach ($nested as $item) {
        if (is_array($item)) array_push($out, ...flatten($item));
        else $out[] = $item;
    }
    return $out;
}
`,
  'php-chunk': `<?php
function my_chunk(array $items, int $size): array {
    if ($size < 1) throw new InvalidArgumentException("size must be at least 1");
    $items = array_values($items);
    $out = [];
    for ($start = 0; $start < count($items); $start += $size) {
        $out[] = array_slice($items, $start, $size);
    }
    return $out;
}
`,
  'php-make-counter': `<?php
function make_counter(int $start = 0): Closure {
    $count = $start;
    return function () use (&$count) {
        $count++;
        return $count;
    };
}
`,
  'php-swap-by-ref': `<?php
function swap(&$a, &$b): void {
    $tmp = $a;
    $a = $b;
    $b = $tmp;
}

function add_to_all(array &$nums, int $n): void {
    foreach ($nums as $i => $value) $nums[$i] = $value + $n;
}
`,
  'php-memoize': `<?php
function memoize(callable $fn): Closure {
    $cache = [];
    return function (...$args) use ($fn, &$cache) {
        $key = serialize($args);
        if (array_key_exists($key, $cache)) return $cache[$key];
        $cache[$key] = $fn(...$args);
        return $cache[$key];
    };
}
`,
  'php-pipe': `<?php
function pipe(callable ...$fns): Closure {
    return function ($x) use ($fns) {
        foreach ($fns as $fn) $x = $fn($x);
        return $x;
    };
}
`,
  'php-group-by': `<?php
function group_by(array $items, callable $keyFn): array {
    $groups = [];
    foreach ($items as $item) $groups[$keyFn($item)][] = $item;
    return $groups;
}
`,
  'php-top-words': `<?php
function top_words(string $text, int $n): array {
    $words = preg_split('/[^a-z]+/', strtolower($text), -1, PREG_SPLIT_NO_EMPTY);
    $counts = array_count_values($words);
    uksort($counts, fn($a, $b) => $counts[$b] <=> $counts[$a] ?: strcmp($a, $b));
    return array_slice(array_keys($counts), 0, $n);
}
`,
  'php-deep-clone': `<?php
class Engine {
    public function __construct(public int $hp = 100) {}
}

class Car {
    public Engine $engine;

    public function __construct(public string $name) {
        $this->engine = new Engine();
    }

    public function __clone() {
        $this->engine = clone $this->engine;
    }
}
`,
  'php-magic-config': `<?php
class Config {
    public function __construct(private array $data = []) {}

    public function __get(string $name) {
        return $this->data[$name] ?? null;
    }

    public function __set(string $name, $value): void {
        $this->data[$name] = $value;
    }

    public function __isset(string $name): bool {
        return isset($this->data[$name]);
    }

    public function __unset(string $name): void {
        unset($this->data[$name]);
    }

    public function toArray(): array {
        return $this->data;
    }
}
`,
}
