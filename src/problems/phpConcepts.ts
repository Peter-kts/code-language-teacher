import type { ConceptGroup, Problem } from './problems'

// PHP concept problems: how PHP itself behaves (the gotchas interviews like to ask about), and
// the array and function helpers interviews ask you to write yourself. The twin of the Python
// and JavaScript tracks, and like them they only exist in their own language. Their code runs
// as a whole, example lines included, so the visualizer shows references, closures and shared
// objects in action; the tests use `run` code instead (a function body that can use everything
// the learner's code defines).

// `concepts` are ids in the PHP glossary (src/syntax/phpCards.ts).
const concept = (
  p: Omit<Problem, 'starters' | 'track' | 'concepts' | 'group'> & { starter: string; concepts: string[]; group: ConceptGroup },
): Problem => {
  const { starter, concepts, ...rest } = p
  return { ...rest, track: 'php-concepts', concepts: { python: [], javascript: [], php: concepts }, starters: { python: '', javascript: '', php: starter } }
}

/** A test's `run` code, one line per argument. */
const php = (...lines: string[]) => lines.join('\n')

const GUESS = 'Guess what this prints, one line per line of output. Then check your guess and step through to see why.'

export const PHP_CONCEPTS: Problem[] = [
  // ---------- Gotchas: predict the output ----------
  concept({
    id: 'php-loose-equals',
    group: 'predict',
    concepts: ['comparisons', 'types', 'truthiness'],
    title: '== vs ===',
    difficulty: 'Warm-up',
    kind: 'predict',
    statement: [GUESS, 'Write each line the way var_dump does, like bool(true).'],
    hints: [
      '== converts the two sides to a common type before comparing. === never converts: the type has to match too.',
      'Two strings that both look like numbers are compared as numbers with ==.',
    ],
    explain: [
      '0 == "a" is false in PHP 8: a number and a string that isn\'t numeric are compared as strings, "0" against "a". (Before PHP 8 this was true, a famous bug source.)',
      '"1" == "01", "10" == "1e1" and 100 == "1e2" are all true: when both sides look like numbers, == compares them as numbers, and 1e1 is 10 written in scientific notation.',
      'null == false is true because both count as "empty" when converted to bool. 1 === 1.0 is false: one is an int and one is a float, and === checks the type.',
      'Rule of thumb for interviews: use === unless you really mean "convert first". It is never surprising.',
    ],
    functionName: '',
    starter: `<?php
var_dump(0 == "a");
var_dump("1" == "01");
var_dump("10" == "1e1");
var_dump(100 == "1e2");
var_dump(null == false);
var_dump("abc" === "abc");
var_dump(1 === 1.0);
`,
    tests: [],
  }),
  concept({
    id: 'php-type-juggling',
    group: 'predict',
    concepts: ['types', 'math', 'strings'],
    title: 'Numbers, Strings and Floats',
    difficulty: 'Warm-up',
    kind: 'predict',
    statement: [GUESS, 'Write echo output as it would print, and var_dump lines like int(12) or bool(false).'],
    hints: [
      '+ always means maths in PHP, and . always means "join strings". The operator decides, not the values.',
      '/ gives a float when it doesn\'t divide evenly; intdiv() drops the remainder.',
      'Floats are stored in binary, so 0.1 and 0.2 are each a tiny bit off.',
    ],
    explain: [
      '"5" + "5" is 10: + turns numeric strings into numbers. "5" . "5" is "55": the dot joins strings. Unlike JavaScript, PHP has a separate operator for each, so there is no guessing.',
      '7 / 2 is 3.5 (a float), intdiv(7, 2) is 3 and 7 % 3 is 1.',
      '0.1 + 0.2 == 0.3 is false: the sum is 0.30000000000000004. Compare floats after rounding, or check that the difference is tiny, never with == directly.',
      '(int) "12abc" reads the leading digits: 12. (bool) "0" is false, a PHP special case, but (bool) "0.0" is true: only "" and "0" are false strings.',
    ],
    functionName: '',
    starter: `<?php
echo "5" + "5", "\\n";
echo "5" . "5", "\\n";
echo 7 / 2, " ", intdiv(7, 2), " ", 7 % 3, "\\n";
var_dump(0.1 + 0.2 == 0.3);
echo round(0.1 + 0.2, 2) == 0.3 ? "close enough" : "still no", "\\n";
var_dump((int) "12abc");
var_dump((bool) "0");
var_dump((bool) "0.0");
`,
    tests: [],
  }),
  concept({
    id: 'php-foreach-reference',
    group: 'predict',
    concepts: ['by-reference', 'mutate-while-looping', 'for-list'],
    title: 'The foreach Reference Trap',
    difficulty: 'Easy',
    kind: 'predict',
    statement: [GUESS, 'This one is a classic PHP interview question. Write each line the way implode prints it, like 1, 2, 3.'],
    hints: [
      'foreach ($nums as &$n) makes $n a second name for each item in turn. After the loop, $n is still a name for the last item.',
      'The second loop assigns each item to $n. But $n is the last item...',
    ],
    explain: [
      'The first loop works as hoped: &$n points at each item in turn, so $n *= 10 changes the array itself: 10, 20, 30.',
      'But after that loop $n is still a reference to the last item, $nums[2]. The second loop, foreach ($nums as $n), copies each item into $n, which writes into $nums[2] each time: first 10, then 20, then 20 again (the last item copying itself). So the array ends as 10, 20, 20.',
      'The fix is one line: unset($n) right after a by-reference loop breaks the link, as the third block does. Many teams also just avoid &$ in foreach and write $nums[$i] = ... instead.',
    ],
    functionName: '',
    starter: `<?php
$nums = [1, 2, 3];
foreach ($nums as &$n) {
    $n *= 10;
}
echo implode(", ", $nums), "\\n";

foreach ($nums as $n) {
    // nothing here: just looping
}
echo implode(", ", $nums), "\\n";

$fixed = [1, 2, 3];
foreach ($fixed as &$f) {
    $f *= 10;
}
unset($f);
foreach ($fixed as $f) {
}
echo implode(", ", $fixed), "\\n";
`,
    tests: [],
  }),
  concept({
    id: 'php-copy-vs-share',
    group: 'predict',
    concepts: ['references-vs-copies', 'clone', 'array-vs-object'],
    title: 'Arrays Copy, Objects Share',
    difficulty: 'Easy',
    kind: 'predict',
    statement: [GUESS, 'Arrays print with json_encode, like [1,2] and ["pen"], and var_dump prints one bool(...) per value.'],
    hints: [
      '$b = $a on an array copies the array. Changing $b leaves $a alone.',
      '$y = $x on an object copies the handle, not the object: both names point at one Box.',
      'clone makes a new Box, and the array inside it is copied along with it.',
    ],
    explain: [
      'In PHP an array is a value, like a number: $b = $a gives $b its own copy (PHP only really copies it when one of them changes). So $a is still [1,2].',
      'An object is different: $y = $x copies a handle that points at the same object, so $y->items[] = "pen" is seen through $x too. That is the same as JavaScript and Python, and the opposite of PHP\'s own arrays, which is what trips people up.',
      'clone $x makes a second Box. Its items array is copied along with it, so adding "cup" to $z leaves $x alone. $x === $y is true (one object), $x === $z is false (two objects).',
    ],
    functionName: '',
    starter: `<?php
class Box {
    public array $items = [];
}

$a = [1, 2];
$b = $a;
$b[] = 3;
echo json_encode($a), " ", json_encode($b), "\\n";

$x = new Box();
$y = $x;
$y->items[] = "pen";
echo json_encode($x->items), "\\n";

$z = clone $x;
$z->items[] = "cup";
echo json_encode($x->items), " ", json_encode($z->items), "\\n";
var_dump($x === $y, $x === $z);
`,
    tests: [],
  }),
  concept({
    id: 'php-array-keys',
    group: 'predict',
    concepts: ['dicts', 'array-vs-object', 'json'],
    title: 'Array Keys That Change',
    difficulty: 'Easy',
    kind: 'predict',
    statement: [GUESS, 'Write echo output as it prints, and json_encode output exactly, like [1,2] or {"a":1}.'],
    hints: [
      'A string key that looks like a plain whole number ("1") is stored as the int 1. "01" doesn\'t look like a plain number, so it stays a string.',
      'true as a key becomes 1, and null becomes "".',
      'json_encode writes a list [..] only when the keys are exactly 0, 1, 2... in order; anything else becomes an object {..}.',
    ],
    explain: [
      'PHP arrays are ordered maps, and keys are only ever ints or strings. "1" and true both turn into the int key 1, so the three writes to key 1 replace each other and only "true" is left. "01" stays a string key, and null becomes the empty string. That leaves 3 keys.',
      'json_encode($a) gives an object, because the keys aren\'t 0, 1, 2. That surprises people sending arrays to JavaScript.',
      '$list[] = "b" uses the next number after the biggest int key so far: 6, not 1.',
    ],
    functionName: '',
    starter: `<?php
$a = [];
$a[1] = "int one";
$a["1"] = "string one";
$a[true] = "true";
$a["01"] = "leading zero";
$a[null] = "null";
echo count($a), "\\n";
echo json_encode(array_keys($a)), "\\n";
echo json_encode($a), "\\n";

$list = [5 => "a"];
$list[] = "b";
echo json_encode(array_keys($list)), "\\n";
`,
    tests: [],
  }),
  concept({
    id: 'php-isset-empty',
    group: 'predict',
    concepts: ['null-coalescing', 'truthiness', 'membership'],
    title: 'isset, empty and ??',
    difficulty: 'Easy',
    kind: 'predict',
    statement: [GUESS, 'Write var_dump lines like bool(true), and echo output as it prints.'],
    hints: [
      'isset() is false for a key that is missing and for a key whose value is null.',
      'empty() is true for anything that counts as false: 0, "0", "", null, [] and false.',
      '?? gives the right side when the left is missing or null, without a warning.',
    ],
    explain: [
      'isset($user["nick"]) is false even though the key exists, because its value is null. array_key_exists("nick", $user) asks only "is the key there?", so it is true. Pick the one that matches your question.',
      'empty($user["age"]) is true because the age is 0, and empty("0") is true because "0" is a false string in PHP. A form that sends "0" can look empty by accident.',
      '?? fills in a default for both a null value and a missing key, and never warns. Reading $user["email"] directly would give a Warning: Undefined array key.',
    ],
    functionName: '',
    starter: `<?php
$user = ["name" => "Ada", "nick" => null, "age" => 0];
var_dump(isset($user["nick"]));
var_dump(array_key_exists("nick", $user));
var_dump(empty($user["age"]));
var_dump(empty("0"));
echo $user["nick"] ?? "no nick", "\\n";
echo $user["email"] ?? "no email", "\\n";
`,
    tests: [],
  }),
  concept({
    id: 'php-strpos-zero',
    group: 'predict',
    concepts: ['string-methods', 'truthiness', 'comparisons'],
    title: 'When Found Looks Like Not Found',
    difficulty: 'Easy',
    kind: 'predict',
    statement: [GUESS, 'Write echo output as it prints, and var_dump lines like bool(true) or int(3).'],
    hints: [
      'strpos returns the position where the text starts, counting from 0, or false when it isn\'t there.',
      'What does if do with 0?',
    ],
    explain: [
      '"apple" starts at position 0, and if (0) counts as false, so the first check says "no apple?" even though it is there. "pie" starts at 6, which counts as true.',
      'The fix is to compare with !== false, which tells 0 apart from false. Since PHP 8 there is also str_contains(), which just answers true or false.',
      'The same trap comes with array_search (an item at index 0) and any function that returns "a position, or false".',
    ],
    functionName: '',
    starter: `<?php
$s = "apple pie";
if (strpos($s, "apple")) {
    echo "found apple\\n";
} else {
    echo "no apple?\\n";
}
if (strpos($s, "pie")) {
    echo "found pie\\n";
}
if (strpos($s, "apple") !== false) {
    echo "found apple, really\\n";
}
var_dump(str_contains($s, "apple"));
var_dump(strpos($s, "cake"));
`,
    tests: [],
  }),
  concept({
    id: 'php-sort-traps',
    group: 'predict',
    concepts: ['sorting', 'sort-gotcha', 'json'],
    title: 'sort() and array_filter() Surprises',
    difficulty: 'Easy',
    kind: 'predict',
    statement: [GUESS, 'Write var_dump lines like bool(true), and json_encode output exactly, like [1,2] or {"a":1}.'],
    hints: [
      'sort() changes the array you give it (it takes it by reference) and returns true, not the sorted array.',
      'sort() also throws the keys away and numbers the items 0, 1, 2... asort() keeps each key with its value.',
      'array_filter() keeps the original keys of the items it keeps.',
    ],
    explain: [
      'sort($nums) sorts $nums in place and returns true, so $result is bool(true). Writing $sorted = sort($nums) is a common bug.',
      'sort() on ["Bo" => 30, "Ada" => 25] loses the names: the result is the list [25,30]. asort() sorts by value but keeps the keys, and ksort() sorts by key.',
      'array_filter() keeps keys, so the even numbers keep their old keys 1 and 3, and json_encode writes an object. array_values() numbers them 0, 1 again, giving [2,4]. Forgetting that is a classic way to send {"1":2,"3":4} to a JavaScript front end that expected a list.',
    ],
    functionName: '',
    starter: `<?php
$nums = [3, 1, 2];
$result = sort($nums);
var_dump($result);
echo json_encode($nums), "\\n";

$ages = ["Bo" => 30, "Ada" => 25];
sort($ages);
echo json_encode($ages), "\\n";

$ages = ["Bo" => 30, "Ada" => 25];
asort($ages);
echo json_encode($ages), "\\n";

$evens = array_filter([1, 2, 3, 4], fn($n) => $n % 2 === 0);
echo json_encode($evens), "\\n";
echo json_encode(array_values($evens)), "\\n";
`,
    tests: [],
  }),
  concept({
    id: 'php-closure-use',
    group: 'predict',
    concepts: ['closures', 'arrow-functions', 'by-reference'],
    title: 'What a Closure Remembers',
    difficulty: 'Medium',
    kind: 'predict',
    statement: [GUESS, 'Write each line the way echo prints it, like 20 40 20.'],
    hints: [
      'use ($rate) copies the value of $rate into the closure when the closure is made.',
      'use (&$rate) shares the variable itself, so the closure sees later changes.',
      'fn() => captures by value automatically, at the moment it is made.',
    ],
    explain: [
      '$byValue copied $rate when it was made, while it was 10, so it gives 2 × 10 = 20 even after $rate becomes 20. $byRef holds the variable itself, so it sees 20: 40. The arrow function also copied 10 when it was made: 20.',
      'This is the opposite of JavaScript and Python, where closures always see the variable as it is now. In PHP you choose: use ($x) for a snapshot, use (&$x) to share.',
      '$tick copies $count (0) when it is made, and each call starts again from that copy: $count++ only changes the call\'s own copy, so every call returns 1, and the outer $count is still 0. A counter needs use (&$count).',
    ],
    functionName: '',
    starter: `<?php
$rate = 10;
$byValue = function ($n) use ($rate) {
    return $n * $rate;
};
$byRef = function ($n) use (&$rate) {
    return $n * $rate;
};
$arrow = fn($n) => $n * $rate;
$rate = 20;
echo $byValue(2), " ", $byRef(2), " ", $arrow(2), "\\n";

$count = 0;
$tick = function () use ($count) {
    $count++;
    return $count;
};
echo $tick(), " ", $tick(), " ", $count, "\\n";
`,
    tests: [],
  }),
  concept({
    id: 'php-scope-static',
    group: 'predict',
    concepts: ['scope', 'functions', 'undefined-variable'],
    title: 'Global, Static and Function Scope',
    difficulty: 'Medium',
    kind: 'predict',
    statement: [GUESS, 'Write each line the way echo prints it.'],
    hints: [
      'A PHP function can\'t see variables from outside it at all, unless it asks for them.',
      'static $calls = 0 runs once; after that the function keeps $calls between calls.',
      'global $greeting reaches the variable outside the function.',
    ],
    explain: [
      'Inside greet(), $greeting doesn\'t exist: PHP functions start with no outside variables, unlike JavaScript and Python, where an inner function can read the outer ones. isset() is false, so it returns "no greeting here".',
      'static $calls = 0 is set once, the first time, and the value stays between calls, so the third call returns 3. It is a counter that only this function can see.',
      'global $greeting links the name to the outside variable, so greetGlobal() returns "hi". In real code, passing the value in as a parameter is clearer than global.',
    ],
    functionName: '',
    starter: `<?php
$greeting = "hi";

function greet() {
    return isset($greeting) ? $greeting : "no greeting here";
}
echo greet(), "\\n";

function counter() {
    static $calls = 0;
    $calls++;
    return $calls;
}
counter();
counter();
echo counter(), "\\n";

function greetGlobal() {
    global $greeting;
    return $greeting;
}
echo greetGlobal(), "\\n";
`,
    tests: [],
  }),
  concept({
    id: 'php-shallow-clone',
    group: 'predict',
    concepts: ['clone', 'references-vs-copies', 'composition'],
    title: 'clone Is Only One Level Deep',
    difficulty: 'Medium',
    kind: 'predict',
    statement: [GUESS, 'Write echo output as it prints, and var_dump lines like bool(true).'],
    hints: [
      'clone copies each property of the object. An array property is copied as an array.',
      'An object property is copied as a handle: the copy points at the same Engine.',
    ],
    explain: [
      'clone $a makes a new Car and copies each property into it. $tags is an array, so the copy gets its own array: adding "red" to $b leaves $a with 0 tags.',
      'But $engine holds an object, and copying it copies the handle. Both cars share one Engine, so $b->engine->hp = 300 shows up in $a too, and $a->engine === $b->engine is true. That is a shallow copy.',
      'The fix is a __clone() method on Car that clones the engine as well: PHP runs it on the new copy. The Deep Clone problem asks you to write it.',
    ],
    functionName: '',
    starter: `<?php
class Engine {
    public int $hp = 100;
}

class Car {
    public array $tags = [];
    public Engine $engine;

    public function __construct() {
        $this->engine = new Engine();
    }
}

$a = new Car();
$b = clone $a;
$b->tags[] = "red";
$b->engine->hp = 300;
echo count($a->tags), " ", $a->engine->hp, "\\n";
var_dump($a->engine === $b->engine);
`,
    tests: [],
  }),

  // ---------- Write the built-ins yourself ----------
  concept({
    id: 'php-map-filter',
    group: 'builtins',
    concepts: ['map-filter', 'functions', 'for-list'],
    title: 'Write array_map and array_filter',
    difficulty: 'Warm-up',
    kind: 'build',
    statement: [
      'Interviews like to check that you know what the built-ins do by having you write them. my_map($fn, $items) returns a list of $fn($item) for each item. my_filter($items, $fn) returns the items for which $fn($item) is true.',
      'Unlike array_filter, my_filter should return a plain list numbered 0, 1, 2... Note the argument order: PHP\'s own array_map takes the function first and array_filter takes it second, and so do these.',
    ],
    hints: [
      'Start with $out = []; then foreach ($items as $item) and $out[] = ... adds to the end.',
      'A callable is called like a function: $fn($item).',
      'Adding with $out[] = $item numbers the result 0, 1, 2 on its own, whatever the input\'s keys were.',
    ],
    functionName: 'my_map,my_filter',
    starter: `<?php
function my_map(callable $fn, array $items): array {
    // return [$fn(first item), $fn(second item), ...]
    return [];
}

function my_filter(array $items, callable $fn): array {
    // return the items where $fn($item) is true, numbered 0, 1, 2...
    return [];
}

print_r(my_map(fn($n) => $n * 2, [1, 2, 3]));
print_r(my_filter([1, 2, 3, 4], fn($n) => $n % 2 === 0));
`,
    tests: [
      { name: 'my_map doubles each number', args: [], run: php('return my_map(fn($n) => $n * 2, [1, 2, 3]);'), expected: [2, 4, 6] },
      { name: 'my_map works on strings', args: [], run: php('return my_map("strtoupper", ["a", "b"]);'), expected: ['A', 'B'] },
      { name: 'my_map of nothing is nothing', args: [], run: php('return my_map(fn($n) => $n, []);'), expected: [] },
      { name: 'my_filter keeps the evens', args: [], run: php('return my_filter([1, 2, 3, 4], fn($n) => $n % 2 === 0);'), expected: [2, 4] },
      {
        name: 'my_filter returns a list, numbered from 0',
        args: [],
        run: php('$kept = my_filter([5, 6, 7], fn($n) => $n > 5);', 'return array_keys($kept);'),
        expected: [0, 1],
      },
    ],
  }),
  concept({
    id: 'php-reduce',
    group: 'builtins',
    concepts: ['reduce', 'functions', 'for-list'],
    title: 'Write array_reduce',
    difficulty: 'Easy',
    kind: 'build',
    statement: [
      'my_reduce($items, $fn, $initial) folds a list into one value: it starts with $carry = $initial, then for each item sets $carry = $fn($carry, $item), and returns the final $carry.',
      'Summing, finding the biggest, counting and building a string are all reductions.',
    ],
    hints: ['$carry = $initial before the loop.', 'Inside foreach: $carry = $fn($carry, $item);', 'With no items, the answer is just $initial.'],
    functionName: 'my_reduce',
    starter: `<?php
function my_reduce(array $items, callable $fn, $initial = null) {
    // start from $initial, and let $fn combine it with each item in turn
    return null;
}

echo my_reduce([1, 2, 3, 4], fn($carry, $n) => $carry + $n, 0), "\\n";
`,
    tests: [
      { name: 'sums a list', args: [], run: php('return my_reduce([1, 2, 3, 4], fn($c, $n) => $c + $n, 0);'), expected: 10 },
      { name: 'finds the biggest', args: [], run: php('return my_reduce([3, 9, 2], fn($c, $n) => max($c, $n), PHP_INT_MIN);'), expected: 9 },
      { name: 'builds a string', args: [], run: php('return my_reduce(["a", "b", "c"], fn($c, $s) => $c . $s, ">");'), expected: '>abc' },
      { name: 'an empty list gives the initial value', args: [], run: php('return my_reduce([], fn($c, $n) => $c + $n, 7);'), expected: 7 },
      {
        name: 'counts into an array',
        args: [],
        run: php('return my_reduce(["a", "b", "a"], function ($c, $s) {', '    $c[$s] = ($c[$s] ?? 0) + 1;', '    return $c;', '}, []);'),
        expected: { a: 2, b: 1 },
      },
    ],
  }),
  concept({
    id: 'php-flatten',
    group: 'builtins',
    concepts: ['recursion', 'lists', 'types'],
    title: 'Flatten Nested Arrays',
    difficulty: 'Easy',
    kind: 'build',
    statement: [
      'flatten($nested) takes an array that may hold arrays, which may hold more arrays, and returns one flat list of all the values in order. flatten([1, [2, [3, 4]], 5]) is [1, 2, 3, 4, 5].',
    ],
    hints: [
      'is_array($item) tells an array from a plain value.',
      'For an array item, flatten it too (recursion) and add each of its values to the result.',
      'array_push($out, ...flatten($item)) adds them all at once; ... spreads the list into separate arguments.',
    ],
    functionName: 'flatten',
    starter: `<?php
function flatten(array $nested): array {
    // plain values go straight in; arrays get flattened first
    return [];
}

echo json_encode(flatten([1, [2, [3, 4]], 5])), "\\n";
`,
    tests: [
      { name: 'flattens two levels', args: [], run: php('return flatten([1, [2, [3, 4]], 5]);'), expected: [1, 2, 3, 4, 5] },
      { name: 'a flat list stays the same', args: [], run: php('return flatten([1, 2, 3]);'), expected: [1, 2, 3] },
      { name: 'empty arrays disappear', args: [], run: php('return flatten([[], [1, []], [[[]]]]);'), expected: [1] },
      { name: 'goes as deep as it needs', args: [], run: php('return flatten([[[[["deep"]]]], "top"]);'), expected: ['deep', 'top'] },
      { name: 'keys are thrown away', args: [], run: php('return flatten(["a" => 1, "b" => ["c" => 2]]);'), expected: [1, 2] },
    ],
  }),
  concept({
    id: 'php-chunk',
    group: 'builtins',
    concepts: ['lists', 'slicing', 'off-by-one'],
    title: 'Write array_chunk',
    difficulty: 'Easy',
    kind: 'build',
    statement: [
      'my_chunk($items, $size) splits a list into lists of $size items, in order; the last one holds whatever is left. my_chunk([1, 2, 3, 4, 5], 2) is [[1, 2], [3, 4], [5]].',
      'Throw an InvalidArgumentException if $size is less than 1, the way array_chunk does.',
    ],
    hints: [
      'array_slice($items, $start, $size) gives up to $size items from $start.',
      'Step $start by $size: for ($start = 0; $start < count($items); $start += $size)',
      'Or build a $current list and push it to the result each time it reaches $size, plus once more at the end if it isn\'t empty.',
    ],
    functionName: 'my_chunk',
    starter: `<?php
function my_chunk(array $items, int $size): array {
    // split $items into lists of $size
    return [];
}

echo json_encode(my_chunk([1, 2, 3, 4, 5], 2)), "\\n";
`,
    tests: [
      { name: 'the last chunk holds what is left', args: [], run: php('return my_chunk([1, 2, 3, 4, 5], 2);'), expected: [[1, 2], [3, 4], [5]] },
      { name: 'an even split', args: [], run: php('return my_chunk(["a", "b", "c", "d"], 2);'), expected: [['a', 'b'], ['c', 'd']] },
      { name: 'a size bigger than the list', args: [], run: php('return my_chunk([1, 2], 5);'), expected: [[1, 2]] },
      { name: 'nothing to split', args: [], run: php('return my_chunk([], 3);'), expected: [] },
      {
        name: 'a size under 1 is refused',
        args: [],
        run: php('try {', '    my_chunk([1, 2], 0);', '    return "no error";', '} catch (InvalidArgumentException $e) {', '    return "error";', '}'),
        expected: 'error',
      },
    ],
  }),

  // ---------- Closures, references and callables ----------
  concept({
    id: 'php-make-counter',
    group: 'php-functions',
    concepts: ['closures', 'by-reference', 'scope'],
    title: 'Counter With a Closure',
    difficulty: 'Easy',
    kind: 'build',
    statement: [
      'make_counter($start = 0) returns a function. Each call of that function adds 1 and returns the new count: the first call returns $start + 1.',
      'Two counters must count separately. This is the closure question in PHP: the count has to live on between calls, but no global variable is allowed.',
    ],
    hints: [
      'Inside make_counter, keep $count = $start, and return function () use (...) { ... };',
      'use ($count) would copy the count, so every call would start again from the copy. use (&$count) shares the variable, so the change is kept.',
    ],
    functionName: 'make_counter',
    starter: `<?php
function make_counter(int $start = 0): Closure {
    $count = $start;
    return function () {
        // add 1 to the count and return it (the function needs to "use" $count)
        return 0;
    };
}

$next = make_counter();
$next();
echo $next(), "\\n";
`,
    tests: [
      { name: 'counts 1, 2, 3', args: [], run: php('$c = make_counter();', 'return [$c(), $c(), $c()];'), expected: [1, 2, 3] },
      { name: 'can start somewhere else', args: [], run: php('$c = make_counter(10);', 'return [$c(), $c()];'), expected: [11, 12] },
      {
        name: 'two counters count separately',
        args: [],
        run: php('$a = make_counter();', '$b = make_counter();', '$a(); $a();', 'return [$a(), $b()];'),
        expected: [3, 1],
      },
    ],
  }),
  concept({
    id: 'php-swap-by-ref',
    group: 'php-functions',
    concepts: ['by-reference', 'functions', 'references-vs-copies'],
    title: 'Change the Caller\'s Variables',
    difficulty: 'Easy',
    kind: 'build',
    statement: [
      'PHP passes arrays and numbers to functions as copies, so a function can\'t change the caller\'s variables, unless the parameter is written with &.',
      'swap(&$a, &$b) swaps the two variables it is given. add_to_all(array &$nums, $n) adds $n to every number in the caller\'s array. Both return nothing: the change itself is the result.',
    ],
    hints: [
      'function swap(&$a, &$b): void. Use a third variable: $tmp = $a; then $a = $b; $b = $tmp;',
      'For add_to_all, loop with keys: foreach ($nums as $i => $value) $nums[$i] = $value + $n;',
      'foreach ($nums as &$v) works too, but remember unset($v) after the loop.',
    ],
    functionName: 'swap,add_to_all',
    starter: `<?php
function swap($a, $b): void {
    // make the caller's two variables trade values (the parameters need something first)
}

function add_to_all(array $nums, int $n): void {
    // add $n to every number in the caller's array
}

$x = 1;
$y = 2;
swap($x, $y);
echo $x, " ", $y, "\\n";
`,
    tests: [
      { name: 'swap trades two numbers', args: [], run: php('$x = 1; $y = 2;', 'swap($x, $y);', 'return [$x, $y];'), expected: [2, 1] },
      { name: 'swap works on strings', args: [], run: php('$a = "left"; $b = "right";', 'swap($a, $b);', 'return [$a, $b];'), expected: ['right', 'left'] },
      { name: 'add_to_all changes the caller\'s array', args: [], run: php('$nums = [1, 2, 3];', 'add_to_all($nums, 10);', 'return $nums;'), expected: [11, 12, 13] },
      {
        name: 'add_to_all keeps the keys',
        args: [],
        run: php('$scores = ["ada" => 5, "bo" => 7];', 'add_to_all($scores, 1);', 'return $scores;'),
        expected: { ada: 6, bo: 8 },
      },
    ],
  }),
  concept({
    id: 'php-memoize',
    group: 'php-functions',
    concepts: ['memoization', 'closures', 'spread'],
    title: 'Memoize a Function',
    difficulty: 'Medium',
    kind: 'build',
    statement: [
      'memoize($fn) returns a faster version of $fn that remembers its answers. The first call with some arguments runs $fn and saves the result; later calls with the same arguments return the saved result without running $fn again.',
      'It should work for any number of arguments, so collect them with ...$args and turn them into a cache key with serialize($args) (array keys must be ints or strings).',
    ],
    hints: [
      'return function (...$args) use ($fn, &$cache) { ... }; with $cache = [] made before it. Without & each call would get a fresh copy of the cache.',
      '$key = serialize($args); then if (array_key_exists($key, $cache)) return $cache[$key];',
      'Use array_key_exists, not isset: isset is false for a saved answer of null.',
      'Otherwise $cache[$key] = $fn(...$args); and return it. ...$args spreads the list back into separate arguments.',
    ],
    functionName: 'memoize',
    starter: `<?php
function memoize(callable $fn): Closure {
    $cache = [];
    return function (...$args) use ($fn) {
        // if these $args were seen before, return the saved answer
        // otherwise call $fn(...$args), save the answer, and return it
        return $fn(...$args);
    };
}

$calls = 0;
$slowSquare = memoize(function ($n) use (&$calls) {
    $calls++;
    return $n * $n;
});
$slowSquare(4);
$slowSquare(4);
$slowSquare(5);
echo "ran ", $calls, " times\\n";
`,
    tests: [
      { name: 'returns what $fn returns', args: [], run: php('$double = memoize(fn($n) => $n * 2);', 'return $double(21);'), expected: 42 },
      {
        name: 'runs $fn once per input',
        args: [],
        run: php('$calls = 0;', '$sq = memoize(function ($n) use (&$calls) {', '    $calls++;', '    return $n * $n;', '});', 'return [$sq(3), $sq(3), $sq(4), $calls];'),
        expected: [9, 9, 16, 2],
      },
      {
        name: 'works with two arguments, in order',
        args: [],
        run: php('$calls = 0;', '$sub = memoize(function ($a, $b) use (&$calls) {', '    $calls++;', '    return $a - $b;', '});', 'return [$sub(5, 2), $sub(2, 5), $sub(5, 2), $calls];'),
        expected: [3, -3, 3, 2],
      },
      {
        name: 'remembers an answer of null too',
        args: [],
        run: php('$calls = 0;', '$nothing = memoize(function ($n) use (&$calls) {', '    $calls++;', '    return null;', '});', '$nothing(1);', '$nothing(1);', 'return $calls;'),
        expected: 1,
      },
    ],
  }),
  concept({
    id: 'php-pipe',
    group: 'php-functions',
    concepts: ['functions', 'spread', 'arrow-functions'],
    title: 'Pipe Functions Together',
    difficulty: 'Medium',
    kind: 'build',
    statement: [
      'pipe(...$fns) takes any number of functions and returns one function that runs them in order: pipe($a, $b, $c)($x) is $c($b($a($x))). With no functions it returns its input unchanged.',
      'Callables in PHP can be closures, arrow functions or names of functions as strings, like "trim" or "strrev". PHP 8.1 also lets you write strtoupper(...) to turn a function into a Closure.',
    ],
    hints: [
      'function pipe(callable ...$fns): Closure collects the functions into the array $fns.',
      'Return fn($x) => ... or a function ($x) use ($fns) that loops: foreach ($fns as $fn) $x = $fn($x); return $x;',
      'Or with a reduction: array_reduce($fns, fn($carry, $fn) => $fn($carry), $x).',
    ],
    functionName: 'pipe',
    starter: `<?php
function pipe(callable ...$fns): Closure {
    // return a function that passes its input through each of $fns in turn
    return fn($x) => $x;
}

$shout = pipe("trim", strtoupper(...), fn($s) => $s . "!");
echo $shout("  hello "), "\\n";
`,
    tests: [
      { name: 'runs the functions in order', args: [], run: php('$f = pipe(fn($x) => $x + 1, fn($x) => $x * 10);', 'return $f(2);'), expected: 30 },
      { name: 'takes function names too', args: [], run: php('$f = pipe("trim", "strrev");', 'return $f("  abc ");'), expected: 'cba' },
      { name: 'one function is just that function', args: [], run: php('$f = pipe(fn($x) => $x * $x);', 'return $f(7);'), expected: 49 },
      { name: 'no functions gives the input back', args: [], run: php('$f = pipe();', 'return $f("same");'), expected: 'same' },
    ],
  }),

  // ---------- Arrays as maps: grouping and counting ----------
  concept({
    id: 'php-group-by',
    group: 'php-arrays',
    concepts: ['group-by', 'dicts', 'functions'],
    title: 'Group By',
    difficulty: 'Easy',
    kind: 'build',
    statement: [
      'group_by($items, $keyFn) sorts items into groups: the result maps each key $keyFn($item) to the list of items with that key, in the order they came. Groups appear in the order their first item came.',
      'group_by(["apple", "avocado", "banana"], fn($w) => $w[0]) is ["a" => ["apple", "avocado"], "b" => ["banana"]].',
    ],
    hints: [
      '$groups = []; then for each item, $key = $keyFn($item);',
      '$groups[$key][] = $item; makes the group list the first time and adds to it after that.',
    ],
    functionName: 'group_by',
    starter: `<?php
function group_by(array $items, callable $keyFn): array {
    // key => list of the items with that key
    return [];
}

print_r(group_by(["apple", "avocado", "banana"], fn($w) => $w[0]));
`,
    tests: [
      {
        name: 'groups words by first letter',
        args: [],
        run: php('return group_by(["apple", "avocado", "banana"], fn($w) => $w[0]);'),
        expected: { a: ['apple', 'avocado'], b: ['banana'] },
      },
      {
        name: 'groups numbers by odd or even, in first-seen order',
        args: [],
        run: php('return group_by([3, 4, 5, 6], fn($n) => $n % 2 === 0 ? "even" : "odd");'),
        expected: { odd: [3, 5], even: [4, 6] },
      },
      {
        name: 'groups rows by a field',
        args: [],
        run: php(
          '$people = [["name" => "Ada", "team" => "red"], ["name" => "Bo", "team" => "blue"], ["name" => "Cy", "team" => "red"]];',
          '$teams = group_by($people, fn($p) => $p["team"]);',
          'return [array_keys($teams), array_column($teams["red"], "name")];',
        ),
        expected: [['red', 'blue'], ['Ada', 'Cy']],
      },
      { name: 'no items, no groups', args: [], run: php('return group_by([], fn($x) => $x);'), expected: [] },
    ],
  }),
  concept({
    id: 'php-top-words',
    group: 'php-arrays',
    concepts: ['counting', 'string-methods', 'sorting'],
    title: 'Top Words',
    difficulty: 'Medium',
    kind: 'build',
    statement: [
      'top_words($text, $n) returns the $n most common words in $text, most common first. Ignore case and anything that isn\'t a letter (so "Cat," and "cat" are one word). Words with the same count go A to Z.',
      'top_words("the cat and the hat. The end", 2) is ["the", "and"]: "the" appears 3 times, and the rest once each, so "and" wins the tie alphabetically.',
    ],
    hints: [
      'strtolower, then preg_split(\'/[^a-z]+/\', $text, -1, PREG_SPLIT_NO_EMPTY) gives the words.',
      'Count with $counts[$word] = ($counts[$word] ?? 0) + 1; (array_count_values does it in one go).',
      'uksort($counts, fn($a, $b) => $counts[$b] <=> $counts[$a] ?: strcmp($a, $b)) sorts the words by count, then A to Z. <=> gives -1, 0 or 1, and ?: moves on to the tie-break when it is 0.',
      'array_slice(array_keys($counts), 0, $n). Careful: a word like "1" would turn into an int key, but here words are only letters.',
    ],
    functionName: 'top_words',
    starter: `<?php
function top_words(string $text, int $n): array {
    // count each word (lowercase, letters only), then take the $n most common
    return [];
}

print_r(top_words("the cat and the hat. The end", 2));
`,
    tests: [
      { name: 'the most common word first', args: [], run: php('return top_words("the cat and the hat. The end", 2);'), expected: ['the', 'and'] },
      { name: 'ignores case and punctuation', args: [], run: php('return top_words("Cat, cat! CAT? dog.", 1);'), expected: ['cat'] },
      { name: 'ties go A to Z', args: [], run: php('return top_words("pear apple fig", 3);'), expected: ['apple', 'fig', 'pear'] },
      { name: 'asking for more than there are', args: [], run: php('return top_words("one two two", 5);'), expected: ['two', 'one'] },
      { name: 'no words at all', args: [], run: php('return top_words("... !!", 3);'), expected: [] },
    ],
  }),

  // ---------- Magic methods and clone ----------
  concept({
    id: 'php-deep-clone',
    group: 'php-classes',
    concepts: ['clone', 'composition', 'constructor'],
    title: 'Deep Clone With __clone',
    difficulty: 'Easy',
    kind: 'build',
    statement: [
      'A Car has an Engine. clone $car copies the car, but both cars still share one engine (see the "clone Is Only One Level Deep" problem). Give Car a __clone() method so a cloned car gets an engine of its own.',
      'PHP runs __clone() on the new copy, right after copying its properties, so $this there is the copy.',
    ],
    hints: ['public function __clone() { ... } inside Car.', '$this->engine = clone $this->engine; replaces the shared engine with a copy.'],
    functionName: 'Car',
    starter: `<?php
class Engine {
    public function __construct(public int $hp = 100) {}
}

class Car {
    public Engine $engine;

    public function __construct(public string $name) {
        $this->engine = new Engine();
    }

    // add a __clone() method here, so a copy gets its own engine
}

$a = new Car("A");
$b = clone $a;
$b->engine->hp = 300;
echo $a->engine->hp, "\\n";
`,
    tests: [
      {
        name: 'changing the copy\'s engine leaves the original alone',
        args: [],
        run: php('$a = new Car("A");', '$b = clone $a;', '$b->engine->hp = 300;', 'return [$a->engine->hp, $b->engine->hp];'),
        expected: [100, 300],
      },
      { name: 'the copy has a different Engine object', args: [], run: php('$a = new Car("A");', '$b = clone $a;', 'return $a->engine === $b->engine;'), expected: false },
      {
        name: 'the copy\'s engine starts with the same power',
        args: [],
        run: php('$a = new Car("A");', '$a->engine->hp = 150;', '$b = clone $a;', 'return $b->engine->hp;'),
        expected: 150,
      },
      { name: 'other properties are copied as usual', args: [], run: php('$a = new Car("A");', '$b = clone $a;', '$b->name = "B";', 'return [$a->name, $b->name];'), expected: ['A', 'B'] },
    ],
  }),
  concept({
    id: 'php-magic-config',
    group: 'php-classes',
    concepts: ['magic-methods', 'dicts', 'encapsulation'],
    title: 'A Config Object With __get and __set',
    difficulty: 'Medium',
    kind: 'build',
    statement: [
      'Write a Config class that stores any setting as if it were a property: $config->theme = "dark" saves it, $config->theme reads it back, isset($config->theme) says whether it is set, and unset($config->theme) removes it. Reading a setting that was never set gives null.',
      'new Config(["debug" => true]) starts with those settings, and toArray() returns them all as an array.',
      'Keep the settings in one private array, and use the magic methods __get, __set, __isset and __unset, which PHP calls when code touches a property the class doesn\'t declare.',
    ],
    hints: [
      'private array $data, set from the constructor\'s argument (default []).',
      'public function __get(string $name) { return $this->data[$name] ?? null; }',
      '__set(string $name, $value): void saves into $this->data; __isset(string $name): bool can use isset($this->data[$name]); __unset(string $name): void calls unset on it.',
    ],
    functionName: 'Config',
    starter: `<?php
class Config {
    // keep the settings in one private array, and add __get, __set, __isset, __unset and toArray
}

// Try it: once Config is written, select these lines and press Ctrl+/ to switch them on.
// $config = new Config(["debug" => true]);
// $config->theme = "dark";
// echo $config->theme, "\\n";
`,
    tests: [
      { name: 'a setting reads back', args: [], run: php('$c = new Config();', '$c->theme = "dark";', 'return $c->theme;'), expected: 'dark' },
      { name: 'starts with the settings it was given', args: [], run: php('$c = new Config(["debug" => true]);', 'return $c->debug;'), expected: true },
      { name: 'a missing setting is null', args: [], run: php('$c = new Config();', 'return $c->nothing;'), expected: null },
      {
        name: 'isset and unset work',
        args: [],
        run: php('$c = new Config(["lang" => "php"]);', '$before = isset($c->lang);', 'unset($c->lang);', 'return [$before, isset($c->lang)];'),
        expected: [true, false],
      },
      {
        name: 'toArray gives every setting',
        args: [],
        run: php('$c = new Config(["a" => 1]);', '$c->b = 2;', 'return $c->toArray();'),
        expected: { a: 1, b: 2 },
      },
      { name: 'two configs are separate', args: [], run: php('$x = new Config();', '$y = new Config();', '$x->color = "red";', 'return $y->color;'), expected: null },
    ],
  }),
]
