import { describe, expect, it } from 'vitest'
import { nodeEngine } from './nodeEngine'
import { runTests, runTraced } from './runtime'
import { previousInFrame, scalarChanges } from '../viz/changes'
import { formatValue } from '../viz/format'
import type { Step, TraceResult } from '../types'

// The PHP tracer, run in Node with the same php-wasm build the browser loads. It gives the same
// trace data as the Python and JavaScript tracers, so every visual works on it unchanged.

type Good = Extract<TraceResult, { ok: true }>

async function trace(code: string, call: { name: string; args: unknown[] } | null = null, maxSteps?: number): Promise<Good> {
  const result = await runTraced(nodeEngine, code, call, maxSteps)
  if (!result.ok) throw new Error(result.error.message)
  return result
}

const lines = (steps: Step[]) =>
  steps.map((s) => `${s.line}: ${Object.entries(s.vars).map(([k, v]) => `${k}=${formatValue(v)}`).join(' ')}`.trim())

describe('PHP runTraced', () => {
  it('steps before each line, and on the loop line between passes', async () => {
    const t = await trace(`<?php
$nums = [4, 8];
$total = 0;
foreach ($nums as $n) {
    $total += $n;
}
echo $total, "\\n";
`)
    expect(lines(t.steps)).toEqual([
      '2:',
      '3: $nums=[4, 8]',
      '4: $nums=[4, 8] $total=0',
      '5: $nums=[4, 8] $total=0 $n=4',
      '4: $nums=[4, 8] $total=4 $n=4',
      '5: $nums=[4, 8] $total=4 $n=8',
      '4: $nums=[4, 8] $total=12 $n=8',
      '7: $nums=[4, 8] $total=12 $n=8',
      '7: $nums=[4, 8] $total=12 $n=8',
    ])
    expect(t.console).toEqual([{ stream: 'stdout', text: '12\n', line: 7, step: 8 }])
    expect(t.pointers.map((p) => [p.label, p.target])).toEqual([['$n', '$nums']])
  })

  it('records what an assignment was made of, so the visualizer can break it down', async () => {
    const t = await trace(`<?php
$ages = ["test" => 12];
$n = 4;
$total = 0;
$total += $n + $ages["test"];
`)
    const i = t.steps.findIndex((_, j) => j > 0 && t.steps[j - 1].line === 5)
    const deltas = scalarChanges(t.steps[i], previousInFrame(t.steps, i), t)['$total'].deltas
    expect(deltas.map((d) => d.text)).toEqual(['+16'])
  })

  it('keeps calls apart, shows the call stack, and calls the problem function', async () => {
    const t = await trace(
      `<?php
function fact($n) {
    if ($n <= 1) return 1;
    return $n * fact($n - 1);
}
$x = fact(3);
`,
    )
    expect(formatValue(t.steps[t.steps.length - 1].vars['$x'])).toBe('6')
    const deepest = t.steps.find((s) => s.vars['$n'] && formatValue(s.vars['$n']) === '1')!
    expect(deepest.stack?.map((c) => c.func)).toEqual(['<module>', 'fact', 'fact', 'fact'])
    expect(t.steps.some((s) => s.returned?.func === 'fact')).toBe(true)
  })

  it('names PHP types and draws arrays with keys, objects and static properties', async () => {
    const t = await trace(`<?php
class Ship {
    public static array $manifest = [];
    public array $cargo = [];
    public function __construct(public string $name) {}
}
$ages = ["Ada" => 36];
$ship = new Ship("Aurora");
$ok = true;
$none = null;
$pi = 3.5;
`)
    const last = t.steps[t.steps.length - 1]
    expect(formatValue(last.vars['$ages'])).toBe("['Ada' => 36]")
    expect([last.vars['$ok'].t, last.vars['$none'].t, last.vars['$pi'].t]).toEqual(['bool', 'null', 'float'])
    const node = Object.values(last.nodes ?? {})[0]
    expect(node.cls).toBe('Ship')
    expect(node.fromClass).toEqual(['static manifest'])
  })

  it('draws the built-in heaps as heaps, smallest first', async () => {
    const t = await trace(`<?php
$heap = new SplMinHeap();
foreach ([5, 1, 3] as $n) $heap->insert($n);
`)
    expect(t.heaps).toEqual(['$heap'])
    expect(formatValue(t.steps[t.steps.length - 1].vars['$heap'])).toBe('SplMinHeap [1, 3, 5]')
  })

  it('shows the variables a closure captures', async () => {
    const t = await trace(`<?php
$factor = 3;
$times = function ($x) use ($factor) {
    return $x * $factor;
};
$y = $times(2);
`)
    const inside = t.steps.find((s) => s.func === '$times')!
    expect(inside.captured).toEqual(['$factor'])
    expect(formatValue(t.steps[t.steps.length - 1].vars['$y'])).toBe('6')
  })

  it('reports errors in PHP\'s words, with the line and a traceback', async () => {
    const t = await trace(`<?php
function boom() {
    throw new RuntimeException("no");
}
boom();
`)
    expect(t.error?.message).toBe('RuntimeException: no')
    expect(t.error?.line).toBe(3)
  })

  it('shows warnings in the console as they happen', async () => {
    const t = await trace(`<?php
$a = [];
$b = $a[3] ?? 0;
$c = $a[5];
`)
    expect(t.console.filter((c) => c.stream === 'stderr').map((c) => [c.line, c.text.trim()])).toEqual([[4, 'Warning: Undefined array key 5']])
  })

  it('stops a run that never ends, keeping the steps so far', async () => {
    const t = await trace(`<?php
$i = 0;
while (true) {
    $i++;
}
`, null, 50)
    expect(t.truncated).toBe(true)
    expect(t.steps.length).toBeGreaterThan(40)
  })

  it('gives syntax errors in PHP\'s own words', async () => {
    const result = await runTraced(nodeEngine, '<?php\n$x = ;\n')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error.kind).toBe('syntax')
      expect(result.error.line).toBe(2)
      expect(result.error.message).toMatch(/unexpected token ";"/)
    }
  })

  it('traces instanceof inside a longer condition', async () => {
    // php-parser starts `a instanceof B && c` at the &&; recording it must still give valid PHP.
    const t = await trace(`<?php
class Box {}
$b = new Box();
$ok = $b instanceof Box && 1 === 1;
var_dump($ok);
`)
    expect(t.error).toBe(null)
    expect(t.stdout).toBe('bool(true)\n')
  })

  it('traces instanceof as the test of a ternary', async () => {
    // php-parser starts `a instanceof B ? x : y` at the ?, the same way.
    const t = await trace(`<?php
class Box {}
function size($b) {
    return $b instanceof Box ? 2 : 1;
}
echo size(new Box()), size(3), "\\n";
`)
    expect(t.error).toBe(null)
    expect(t.stdout).toBe('21\n')
  })
})

describe('PHP runTests', () => {
  it('passes and fails cases, and tells a slow answer by its steps', async () => {
    const code = `<?php
function add($a, $b) {
    return $a + $b;
}
`
    const r = await runTests(nodeEngine, code, 'add', [
      { args: [1, 2], expected: 3 },
      { args: [2, 2], expected: 5 },
    ])
    expect(r.map((x) => x.passed)).toEqual([true, false])
    expect(r[1].got).toBe('4')
    const slow = await runTests(nodeEngine, '<?php\nfunction f($n) { $t = 0; for ($i = 0; $i < $n; $i++) $t += $i; return $t; }\n', 'f', [
      { args: [1000], expected: 499500, maxSteps: 100 },
    ])
    expect(slow[0].error).toMatch(/^too slow: still running after 100 steps/)
  })

  it('says which function is missing', async () => {
    const r = await runTests(nodeEngine, '<?php\n$x = 1;\n', 'twoSum', [{ args: [], expected: null }])
    expect(r[0].error).toBe('define a function named twoSum')
  })
})
