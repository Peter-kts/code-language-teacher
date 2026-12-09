import type { SyntaxCard } from './cards'

// The PHP glossary: the same topics, learning path and questions as the Python and JavaScript ones.
// Where a term means the same in every language it keeps the same id, so a link to, say,
// 'two-pointers' finds the right card in any language. Examples leave out the opening <?php
// because Insert pastes them into code that already has it; cards.test.ts adds it and checks
// that every example runs.

export const PHP_CARDS: SyntaxCard[] = [
  // ---------- Level 1: first steps ----------
  {
    id: 'variables',
    title: 'Variables ($name)',
    topic: 'basics',
    level: 1,
    questions: ['remember'],
    keywords: ['variable', 'dollar', 'assign', 'assignment', 'name', 'equals', 'store', 'const', 'define'],
    explanation:
      'Every variable starts with $, and the first assignment creates it: no let or var. Each statement ends with a semicolon. const makes a fixed value with no $.',
    code: `$name = "Ada";
$age = 12;
$age = $age + 1;
const MAX_AGE = 120;
`,
  },
  {
    id: 'types',
    title: 'int, float, string, bool and null',
    topic: 'basics',
    level: 1,
    questions: ['remember'],
    keywords: ['type', 'types', 'gettype', 'get_debug_type', 'int', 'integer', 'float', 'string', 'bool', 'boolean', 'null', 'true', 'false'],
    explanation:
      'PHP keeps whole numbers (int) apart from decimals (float). null means "no value". get_debug_type() tells you the type, and var_dump() shows a value with its type.',
    code: `$count = 3;
$price = 2.5;
$word = "hi";
$done = false;
$answer = null;
$kind = get_debug_type($price);   // "float"
var_dump($count);                 // int(3)
`,
  },
  {
    id: 'math',
    title: 'Math operators',
    topic: 'basics',
    level: 1,
    questions: ['transform'],
    keywords: ['math', 'add', 'subtract', 'multiply', 'divide', 'modulo', 'remainder', 'power', 'intdiv', 'floor', 'operator', 'integer'],
    explanation:
      '/ gives a float when it does not divide evenly, so use intdiv(a, b) for whole-number division. % gives the remainder and ** is a power.',
    code: `$a = 7 / 2;           // 3.5
$b = intdiv(7, 2);    // 3
$c = 7 % 2;           // 1, so 7 is odd
$d = 2 ** 5;          // 32
`,
  },
  {
    id: 'augmented',
    title: 'Updating a variable (+=, ++)',
    topic: 'basics',
    level: 1,
    questions: ['remember', 'repeat'],
    keywords: ['plus', 'equals', 'increment', 'decrement', 'add', 'update', 'counter', 'augmented', 'concatenate'],
    explanation: '$total += $n is short for $total = $total + $n. $count++ adds one and $count-- takes one away. .= adds text onto the end of a string.',
    code: `$total = 0;
foreach ([4, 8, 15] as $n) {
    $total += $n;
}
$count = 0;
$count++;
$word = "ab";
$word .= "c";   // "abc"
`,
  },
  {
    id: 'echo',
    title: 'echo and print_r',
    topic: 'basics',
    level: 1,
    questions: ['text'],
    keywords: ['print', 'echo', 'print_r', 'var_dump', 'output', 'show', 'display', 'debug', 'console', 'log'],
    explanation:
      'echo writes text out. It adds no line break, so end with "\\n" yourself. echo shows an array only as the word Array: use print_r() or var_dump() to see what is inside.',
    code: `$score = 42;
echo "hello\\n";
echo "score: ", $score, "\\n";
print_r([1, 2, 3]);
`,
  },
  {
    id: 'interpolation',
    title: 'Putting values in strings ("{$x}")',
    topic: 'basics',
    level: 1,
    questions: ['text'],
    keywords: ['interpolation', 'template', 'format', 'fstring', 'string', 'double', 'quotes', 'sprintf', 'concatenate', 'dot'],
    explanation:
      'Inside double quotes, PHP fills in variables: "$name" or "{$user->name}". Single quotes keep the text exactly as written. . joins strings, and sprintf() formats numbers.',
    code: `$name = "Ada";
$score = 42;
$line = "$name scored {$score} points";
$plain = 'no $name here';
$joined = "Ada" . " " . "Lovelace";
$price = sprintf("%.2f", 3.14159);   // "3.14"
`,
  },
  {
    id: 'comments',
    title: 'Comments',
    topic: 'basics',
    level: 1,
    questions: ['organize'],
    keywords: ['comment', 'slash', 'hash', 'note', 'explain'],
    explanation: 'Everything after // or # on a line is ignored, and so is anything between /* and */. Use comments to say why, not what.',
    code: `// one line
# also one line
/* several
   lines */
$speed = 3;   // after code too
`,
  },
  {
    id: 'comparisons',
    title: 'Comparisons and ===',
    topic: 'basics',
    level: 1,
    questions: ['decide'],
    keywords: ['compare', 'equal', 'equals', 'triple', 'strict', 'loose', 'greater', 'less', 'not', 'spaceship'],
    explanation:
      '=== checks the value and the type; == converts types first, so "1" == 1 is true. Use === and !== by default. <=> (the spaceship) gives -1, 0 or 1, handy for sorting.',
    code: `$a = 5 === 5;      // true
$b = "5" === 5;    // false: string vs int
$c = "5" == 5;     // true: == converts first
$d = 3 !== 4;      // true
$e = 2 <=> 7;      // -1
`,
  },
  {
    id: 'boolean-logic',
    title: '&&, || and !',
    topic: 'basics',
    level: 1,
    questions: ['decide'],
    keywords: ['and', 'or', 'not', 'boolean', 'logic', 'both', 'either', 'short', 'circuit'],
    explanation: '&& is true when both sides are, || when either is, and ! flips true and false. They stop as soon as the answer is known.',
    code: `$age = 15;
$teen = $age >= 13 && $age <= 19;   // true
$weekend = false || true;           // true
$notDone = !false;                  // true
`,
  },
  {
    id: 'if-else',
    title: 'if / elseif / else',
    topic: 'control',
    level: 1,
    questions: ['decide'],
    keywords: ['if', 'else', 'elseif', 'condition', 'branch', 'choose', 'match', 'ternary'],
    explanation:
      'The first condition that is true runs its block; else catches everything else. PHP writes elseif as one word. match picks a value by comparing with ===.',
    code: `$score = 72;
if ($score >= 90) {
    $grade = "A";
} elseif ($score >= 70) {
    $grade = "B";
} else {
    $grade = "C";
}
$label = $score >= 50 ? "pass" : "fail";
$word = match ($grade) { "A" => "great", "B" => "good", default => "keep going" };
`,
  },
  {
    id: 'for-list',
    title: 'foreach over an array',
    topic: 'control',
    level: 1,
    questions: ['repeat'],
    keywords: ['foreach', 'loop', 'each', 'item', 'array', 'iterate', 'as'],
    explanation: 'foreach ($array as $item) runs the block once for each item, in order. It works on a copy, so changing $item does not change the array.',
    code: `$total = 0;
foreach ([3, 1, 4] as $n) {
    $total += $n;
}
`,
  },
  {
    id: 'for-count',
    title: 'Counting loop: for ($i = 0; ...)',
    topic: 'control',
    level: 1,
    questions: ['repeat'],
    keywords: ['for', 'range', 'count', 'counting', 'loop', 'times', 'index', 'number'],
    explanation:
      'for has three parts: a start, a test checked before each pass, and a step run after each pass. range(1, 5) makes [1, 2, 3, 4, 5], with both ends included.',
    code: `$squares = [];
for ($i = 0; $i < 5; $i++) {
    $squares[] = $i * $i;
}
foreach (range(1, 3) as $n) {
    echo $n, "\\n";
}
`,
  },
  {
    id: 'for-index',
    title: 'Index and item together',
    topic: 'control',
    level: 1,
    questions: ['repeat', 'find'],
    keywords: ['index', 'position', 'key', 'foreach', 'enumerate', 'entries', 'loop'],
    explanation: 'foreach ($array as $i => $item) gives you each position and its item. For a plain list, $i counts 0, 1, 2 ...',
    code: `$names = ["Ada", "Grace", "Linus"];
foreach ($names as $i => $name) {
    echo "$i: $name\\n";
}
`,
  },
  {
    id: 'while',
    title: 'While loop',
    topic: 'control',
    level: 1,
    questions: ['repeat'],
    keywords: ['while', 'loop', 'until', 'repeat', 'condition', 'do'],
    explanation: 'while runs its block again and again as long as the condition is true. Make sure something in the block changes the condition, or it never stops.',
    code: `$n = 20;
$steps = 0;
while ($n > 1) {
    $n = intdiv($n, 2);
    $steps++;
}
`,
  },
  {
    id: 'break-continue',
    title: 'break and continue',
    topic: 'control',
    level: 1,
    questions: ['repeat', 'decide'],
    keywords: ['break', 'continue', 'skip', 'stop', 'exit', 'loop', 'early'],
    explanation: 'break leaves the loop at once. continue skips the rest of this pass and goes on with the next one.',
    code: `$found = null;
foreach ([4, -1, 7, 10] as $n) {
    if ($n < 0) continue;   // skip negatives
    if ($n > 5) {
        $found = $n;
        break;              // stop at the first one over 5
    }
}
`,
  },
  {
    id: 'functions',
    title: 'Functions',
    topic: 'functions',
    level: 1,
    questions: ['organize'],
    keywords: ['function', 'def', 'define', 'parameter', 'argument', 'call', 'return', 'type', 'hint'],
    explanation:
      'function name($a, $b) { ... } makes a function, and return sends a value back. You can add types: function add(int $a, int $b): int. A function cannot see variables from outside it unless you pass them in.',
    code: `function add(int $a, int $b): int {
    return $a + $b;
}

$total = add(2, 3);   // 5
`,
  },
  {
    id: 'return-vs-echo',
    title: 'return vs echo',
    topic: 'errors',
    level: 1,
    questions: ['broke', 'organize'],
    keywords: ['return', 'echo', 'print', 'null', 'output', 'result', 'value'],
    explanation:
      'echo only shows text; the caller gets nothing back. return hands the value back so the caller can use it. A function with no return gives back null.',
    code: `function shout($word) {
    echo strtoupper($word), "\\n";     // shows it, returns null
}

function louder($word) {
    return strtoupper($word);         // gives it back
}

$a = shout("hi");    // null
$b = louder("hi");   // "HI"
`,
  },

  // ---------- Level 2: working with collections ----------
  {
    id: 'lists',
    title: 'Arrays as lists',
    topic: 'collections',
    level: 2,
    questions: ['remember'],
    keywords: ['array', 'list', 'append', 'push', 'pop', 'index', 'count', 'length', 'item', 'brackets'],
    explanation:
      'A PHP array holds items in order: [1, 2, 3]. $list[] = $x adds to the end, array_pop() takes the last one off, and count() says how many there are. Indexes start at 0.',
    code: `$nums = [3, 1, 4];
$nums[] = 1;              // [3, 1, 4, 1]
$last = array_pop($nums); // 1
$first = $nums[0];        // 3
$size = count($nums);     // 3
array_unshift($nums, 9);  // add to the front: [9, 3, 1, 4]
`,
  },
  {
    id: 'slicing',
    title: 'array_slice, array_splice and substr',
    topic: 'collections',
    level: 2,
    questions: ['transform'],
    keywords: ['slice', 'array_slice', 'splice', 'array_splice', 'substr', 'part', 'copy', 'remove', 'insert', 'range'],
    explanation:
      'array_slice($a, start, length) copies part of an array; leave out length to go to the end. array_splice() removes or inserts items in place. substr($s, start, length) does the same for strings.',
    code: `$nums = [10, 20, 30, 40, 50];
$middle = array_slice($nums, 1, 3);   // [20, 30, 40]
$tail = array_slice($nums, -2);       // [40, 50]
array_splice($nums, 1, 2);            // $nums is now [10, 40, 50]
$part = substr("hello", 1, 3);        // "ell"
`,
  },
  {
    id: 'strings',
    title: 'Strings',
    topic: 'collections',
    level: 2,
    questions: ['text'],
    keywords: ['string', 'text', 'character', 'letter', 'strlen', 'length', 'index', 'str_split', 'chars'],
    explanation:
      'strlen() gives a string\'s length and $s[$i] its letter at $i. str_split() turns a string into an array of letters, and implode() joins them back. Strings are values: changing a copy never changes the original.',
    code: `$word = "hello";
$size = strlen($word);          // 5
$first = $word[0];              // "h"
$last = $word[-1];              // "o"
$letters = str_split($word);    // ["h", "e", "l", "l", "o"]
$back = implode("", array_reverse($letters));   // "olleh"
`,
  },
  {
    id: 'string-methods',
    title: 'String functions',
    topic: 'helpers',
    level: 2,
    questions: ['text', 'transform'],
    keywords: ['string', 'strtoupper', 'strtolower', 'trim', 'explode', 'implode', 'str_replace', 'str_contains', 'str_starts_with', 'strpos', 'split', 'join', 'upper', 'lower'],
    explanation:
      'PHP string helpers are plain functions, not methods: strtoupper($s), trim($s), explode(" ", $s) to split, implode(",", $parts) to join, str_replace(), str_contains() and str_starts_with().',
    code: `$s = "  Hello World  ";
$clean = trim($s);                          // "Hello World"
$loud = strtoupper($clean);                 // "HELLO WORLD"
$words = explode(" ", $clean);              // ["Hello", "World"]
$csv = implode(",", $words);                // "Hello,World"
$swap = str_replace("World", "PHP", $clean);
$has = str_contains($clean, "World");       // true
`,
  },
  {
    id: 'dicts',
    title: 'Arrays with keys (associative arrays)',
    topic: 'collections',
    level: 2,
    questions: ['remember', 'find'],
    keywords: ['dict', 'map', 'associative', 'array', 'key', 'value', 'lookup', 'isset', 'unset', 'hash', 'arrow'],
    explanation:
      'The same PHP array can map keys to values: ["Ada" => 36]. $ages["Ada"] reads one, isset() checks a key is there, and unset() removes it. Keys are ints or strings, and reading a missing key gives a warning and null.',
    code: `$ages = ["Ada" => 36, "Grace" => 45];
$ages["Linus"] = 21;
$a = $ages["Ada"];                // 36
$known = isset($ages["Grace"]);   // true
unset($ages["Grace"]);
$maybe = $ages["Bob"] ?? 0;       // 0, no warning
`,
  },
  {
    id: 'array-vs-object',
    title: 'Array or object?',
    topic: 'collections',
    level: 2,
    questions: ['remember', 'solve'],
    keywords: ['array', 'object', 'stdclass', 'class', 'record', 'choose', 'which', 'arrow'],
    explanation:
      'Use an array for a list of items or a lookup table you fill as you go. Use an object (a class, or a quick stdClass) for one thing with named fields; read them with ->. Arrays are copied when passed around, objects are shared.',
    code: `$counts = ["a" => 2, "b" => 1];   // a lookup table: array
$point = new stdClass();           // one thing with fields: object
$point->x = 3;
$point->y = 4;
$distance = sqrt($point->x ** 2 + $point->y ** 2);   // 5
`,
  },
  {
    id: 'dict-loops',
    title: 'Looping over keys and values',
    topic: 'collections',
    level: 2,
    questions: ['repeat'],
    keywords: ['loop', 'foreach', 'key', 'value', 'array_keys', 'array_values', 'items', 'entries'],
    explanation: 'foreach ($array as $key => $value) visits every pair, in the order they were added. array_keys() and array_values() give just one side.',
    code: `$ages = ["Ada" => 36, "Grace" => 45];
foreach ($ages as $name => $age) {
    echo "$name is $age\\n";
}
$names = array_keys($ages);     // ["Ada", "Grace"]
$years = array_values($ages);   // [36, 45]
`,
  },
  {
    id: 'sets',
    title: 'Sets: an array of keys',
    topic: 'collections',
    level: 2,
    questions: ['remember', 'find'],
    keywords: ['set', 'unique', 'distinct', 'seen', 'isset', 'array_unique', 'array_flip', 'keys', 'duplicate'],
    explanation:
      'PHP has no Set, so use an array\'s keys: $seen[$x] = true adds, isset($seen[$x]) checks in one step, unset() removes. array_unique() drops repeats from a list, and array_flip() turns a list into keys.',
    code: `$seen = [];
foreach ([3, 1, 3, 2, 1] as $n) {
    $seen[$n] = true;
}
$has = isset($seen[2]);                     // true
$unique = array_keys($seen);                // [3, 1, 2]
$same = array_unique([3, 1, 3]);            // [3, 1] (keys 0 and 1)
$lookup = array_flip(["a", "b"]);           // ["a" => 0, "b" => 1]
`,
  },
  {
    id: 'membership',
    title: 'in_array and isset',
    topic: 'collections',
    level: 2,
    questions: ['find', 'decide'],
    keywords: ['in', 'contains', 'in_array', 'isset', 'array_key_exists', 'array_search', 'member', 'has', 'find'],
    explanation:
      'in_array($x, $list, true) looks through every item, which takes longer as the list grows. isset($array[$key]) jumps straight to a key. Pass true to in_array so it compares with ===.',
    code: `$nums = [3, 1, 4];
$a = in_array(4, $nums, true);       // true, checks each item
$where = array_search(1, $nums);     // 1, its index
$ages = ["Ada" => 36];
$b = isset($ages["Ada"]);            // true, one step
$c = array_key_exists("Bob", $ages); // false
`,
  },
  {
    id: 'destructuring',
    title: 'Unpacking with [$a, $b] =',
    topic: 'collections',
    level: 2,
    questions: ['remember', 'transform'],
    keywords: ['destructuring', 'unpack', 'list', 'swap', 'brackets', 'assign', 'multiple'],
    explanation:
      '[$a, $b] = [1, 2] sets both at once. It swaps without a spare variable, pulls items out of pairs in a foreach, and can take keys: ["x" => $x] = $point.',
    code: `[$a, $b] = [1, 2];
[$a, $b] = [$b, $a];              // swap: $a = 2, $b = 1
foreach ([[1, 2], [3, 4]] as [$start, $end]) {
    echo $start + $end, "\\n";
}
["x" => $x, "y" => $y] = ["x" => 5, "y" => 6];
`,
  },
  {
    id: 'spread',
    title: 'Spread (...) and array_merge',
    topic: 'collections',
    level: 2,
    questions: ['transform'],
    keywords: ['spread', 'splat', 'dots', 'merge', 'array_merge', 'combine', 'copy', 'unpack', 'arguments'],
    explanation:
      '[...$a, ...$b] builds one array from several, and array_merge($a, $b) does the same. ... also spreads an array into a function\'s arguments: max(...$nums).',
    code: `$a = [1, 2];
$b = [3, 4];
$all = [...$a, ...$b, 5];     // [1, 2, 3, 4, 5]
$same = array_merge($a, $b);  // [1, 2, 3, 4]
$biggest = max(...$all);      // 5
`,
  },
  {
    id: 'truthiness',
    title: 'Truthy and falsy',
    topic: 'basics',
    level: 2,
    questions: ['decide'],
    keywords: ['truthy', 'falsy', 'empty', 'zero', 'null', 'false', 'if', 'boolean', 'condition'],
    explanation:
      'In an if, these count as false: false, 0, 0.0, "", "0", [] and null. Everything else is true. Watch out for "0": a string holding zero is falsy in PHP.',
    code: `$items = [];
if (!$items) {
    echo "nothing yet\\n";
}
$name = "";
$shown = $name ?: "anonymous";   // ?: picks the right side when the left is falsy
$tricky = (bool) "0";            // false!
`,
  },
  {
    id: 'null-coalescing',
    title: '?? and ?->',
    topic: 'basics',
    level: 2,
    questions: ['broke', 'decide'],
    keywords: ['null', 'coalescing', 'default', 'nullsafe', 'optional', 'chaining', 'missing', 'question', 'isset'],
    explanation:
      '$a ?? $b gives $b when $a is null or missing, with no warning: perfect for counting ($counts[$k] ?? 0). $obj?->name gives null instead of an error when $obj is null.',
    code: `$counts = [];
$counts["a"] = ($counts["a"] ?? 0) + 1;   // 1
$user = null;
$name = $user?->name ?? "guest";          // "guest"
$limit = null;
$limit ??= 10;                            // set only if null
`,
  },
  {
    id: 'nested-loops',
    title: 'Nested loops',
    topic: 'control',
    level: 2,
    questions: ['repeat'],
    keywords: ['nested', 'loop', 'inner', 'outer', 'pairs', 'grid', 'two', 'loops'],
    explanation: 'A loop inside a loop runs the inner one completely for each pass of the outer one, so n items give n × n passes.',
    code: `$nums = [1, 2, 3];
$pairs = [];
for ($i = 0; $i < count($nums); $i++) {
    for ($j = $i + 1; $j < count($nums); $j++) {
        $pairs[] = [$nums[$i], $nums[$j]];
    }
}
`,
  },
  {
    id: 'early-return',
    title: 'Returning early',
    topic: 'functions',
    level: 2,
    questions: ['decide', 'find'],
    keywords: ['return', 'early', 'exit', 'guard', 'stop', 'found'],
    explanation: 'return ends the function right away, even in the middle of a loop. Return as soon as you know the answer, and put the "not found" answer after the loop.',
    code: `function firstNegative($nums) {
    foreach ($nums as $i => $n) {
        if ($n < 0) return $i;   // found it: stop here
    }
    return -1;                   // looked at everything
}

$at = firstNegative([4, 2, -7, 1]);   // 2
`,
  },
  {
    id: 'arrow-functions',
    title: 'Anonymous and arrow functions',
    topic: 'functions',
    level: 2,
    questions: ['organize', 'transform'],
    keywords: ['arrow', 'fn', 'lambda', 'anonymous', 'closure', 'callback', 'function', 'use'],
    explanation:
      'fn($x) => $x * 2 is a one-line function that can read the variables around it. function ($x) use ($y) { ... } is the longer form; it only sees what you list in use.',
    code: `$factor = 3;
$times = fn($x) => $x * $factor;
$a = $times(5);                  // 15
$add = function ($a, $b) {
    return $a + $b;
};
$b = $add(2, 3);                 // 5
`,
  },
  {
    id: 'map-filter',
    title: 'array_map and array_filter',
    topic: 'helpers',
    level: 2,
    questions: ['transform'],
    keywords: ['map', 'filter', 'array_map', 'array_filter', 'transform', 'keep', 'each', 'callback'],
    explanation:
      'array_map(fn, $list) makes a new array with fn applied to each item (the function comes first). array_filter($list, fn) keeps the items where fn is true, but keeps their old keys: wrap it in array_values() for a clean list.',
    code: `$nums = [1, 2, 3, 4];
$doubled = array_map(fn($n) => $n * 2, $nums);              // [2, 4, 6, 8]
$evens = array_values(array_filter($nums, fn($n) => $n % 2 === 0));   // [2, 4]
`,
  },
  {
    id: 'reduce',
    title: 'array_reduce',
    topic: 'helpers',
    level: 2,
    questions: ['transform', 'remember'],
    keywords: ['reduce', 'array_reduce', 'fold', 'accumulate', 'total', 'combine', 'sum'],
    explanation: 'array_reduce($list, fn($carry, $item), start) walks the array, passing along a running result. A foreach with a variable does the same and is often clearer.',
    code: `$nums = [4, 8, 15];
$total = array_reduce($nums, fn($carry, $n) => $carry + $n, 0);   // 27
$longest = array_reduce(["a", "abc", "ab"], fn($best, $w) => strlen($w) > strlen($best) ? $w : $best, "");
`,
  },
  {
    id: 'find-some-every',
    title: 'array_find, array_any and array_all',
    topic: 'helpers',
    level: 2,
    questions: ['find', 'decide'],
    keywords: ['find', 'any', 'all', 'some', 'every', 'array_find', 'array_any', 'array_all', 'search', 'first'],
    explanation:
      'New in PHP 8.4: array_find() gives the first item a test passes (or null), array_any() is true if any item passes, and array_all() if every item does.',
    code: `$nums = [3, 8, 12, 5];
$big = array_find($nums, fn($n) => $n > 10);       // 12
$anyEven = array_any($nums, fn($n) => $n % 2 === 0);   // true
$allPositive = array_all($nums, fn($n) => $n > 0);     // true
`,
  },
  {
    id: 'min-max-sum',
    title: 'count, max, min and array_sum',
    topic: 'helpers',
    level: 2,
    questions: ['find', 'transform'],
    keywords: ['count', 'length', 'max', 'min', 'sum', 'array_sum', 'biggest', 'smallest', 'total', 'size'],
    explanation:
      'count($a) is the number of items, array_sum($a) adds them up, and max($a) / min($a) give the biggest and smallest. max() also takes several values: max($a, $b).',
    code: `$nums = [3, 9, 2];
$size = count($nums);       // 3
$total = array_sum($nums);  // 14
$top = max($nums);          // 9
$low = min($nums);          // 2
$bigger = max(4, 7);        // 7
`,
  },
  {
    id: 'sorting',
    title: 'Sorting',
    topic: 'helpers',
    level: 2,
    questions: ['transform', 'organize'],
    keywords: ['sort', 'rsort', 'usort', 'asort', 'ksort', 'arsort', 'order', 'compare', 'spaceship'],
    explanation:
      'sort($a) sorts the array in place (it returns true, not the array). rsort() goes biggest first, usort($a, fn) uses your comparison, and asort()/ksort() sort a keyed array by value or key and keep the pairs.',
    code: `$nums = [3, 1, 2];
sort($nums);                                    // [1, 2, 3]
rsort($nums);                                   // [3, 2, 1]
$words = ["pear", "fig", "apple"];
usort($words, fn($a, $b) => strlen($a) <=> strlen($b));   // ["fig", "pear", "apple"]
$ages = ["Ada" => 36, "Bo" => 5];
asort($ages);                                   // ["Bo" => 5, "Ada" => 36]
`,
  },
  {
    id: 'json',
    title: 'JSON',
    topic: 'helpers',
    level: 2,
    questions: ['text', 'transform'],
    keywords: ['json', 'json_encode', 'json_decode', 'parse', 'stringify', 'text', 'api'],
    explanation: 'json_encode() turns arrays and objects into JSON text. json_decode($text, true) reads it back as arrays (leave out true to get objects).',
    code: `$user = ["name" => "Ada", "langs" => ["PHP", "SQL"]];
$text = json_encode($user);          // '{"name":"Ada","langs":["PHP","SQL"]}'
$back = json_decode($text, true);
$name = $back["name"];               // "Ada"
`,
  },
  {
    id: 'index-error',
    title: 'Undefined array key',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['undefined', 'array', 'key', 'offset', 'index', 'warning', 'null', 'missing', 'range'],
    explanation:
      'Reading past the end of an array, or a key that is not there, gives a Warning: Undefined array key, and the value null. Check with isset() or count() first, or give a default with ??.',
    code: `$nums = [1, 2, 3];
$last = $nums[count($nums) - 1];   // 3, not $nums[count($nums)]
$safe = $nums[10] ?? null;         // null, no warning
`,
  },
  {
    id: 'type-error',
    title: 'TypeError',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['type', 'error', 'typeerror', 'null', 'method', 'call', 'argument', 'unsupported'],
    explanation:
      'A TypeError means a value of the wrong type got somewhere: count() on a number, a function typed int given an array, or adding an array to a number. Calling a method on null is an Error too.',
    code: `function double(int $n): int {
    return $n * 2;
}

try {
    double([1, 2]);
} catch (TypeError $e) {
    echo get_class($e), ": ", $e->getMessage(), "\\n";
}
`,
  },
  {
    id: 'undefined-variable',
    title: 'Undefined variable',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['undefined', 'variable', 'warning', 'typo', 'scope', 'global', 'null', 'function'],
    explanation:
      'Reading a variable that was never set gives a Warning: Undefined variable, and null. Usual causes: a typo in the name, or a function trying to read a variable from outside it (pass it in instead).',
    code: `$total = 10;
function show($total) {   // pass it in: functions do not see outside variables
    echo $total, "\\n";
}
show($total);
`,
  },
  {
    id: 'sort-gotcha',
    title: 'sort() changes the array and returns true',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['sort', 'returns', 'true', 'bool', 'in', 'place', 'copy', 'gotcha', 'keys'],
    explanation:
      '$sorted = sort($nums) leaves $sorted holding true, not the array: sort() changes $nums itself. Sort first, then use $nums. Also, sort() throws away keys; use asort() or ksort() to keep them.',
    code: `$nums = [3, 1, 2];
$oops = sort($nums);   // $oops is true
$first = $nums[0];     // 1: the array itself was sorted
`,
  },
  {
    id: 'off-by-one',
    title: 'Off-by-one mistakes',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['off', 'by', 'one', 'boundary', 'last', 'index', 'range', 'count', 'fencepost'],
    explanation:
      'The last index is count($a) - 1, so loop while $i < count($a), not <=. range(1, 5) includes both ends, unlike Python. When in doubt, try the smallest input by hand.',
    code: `$nums = [5, 6, 7];
for ($i = 0; $i < count($nums); $i++) {   // < not <=
    echo $nums[$i], "\\n";
}
$five = range(1, 5);   // [1, 2, 3, 4, 5]: both ends
`,
  },
  {
    id: 'infinite-loop',
    title: 'Loops that never end',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['infinite', 'loop', 'forever', 'hang', 'stuck', 'while', 'never', 'ends'],
    explanation: 'A while loop only stops when its condition turns false. If nothing inside changes it, it runs forever. Check that each pass moves toward the end.',
    code: `$i = 0;
while ($i < 3) {
    echo $i, "\\n";
    $i++;   // without this line the loop never ends
}
`,
  },
  {
    id: 'missing-return',
    title: 'Forgot to return',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['return', 'null', 'missing', 'forgot', 'nothing', 'result'],
    explanation: 'A function that ends without return gives back null. If a test says it got null, look for a path through your function that never reaches a return.',
    code: `function isEven($n) {
    if ($n % 2 === 0) return true;
    return false;   // without this, odd numbers would give null
}

$a = isEven(3);   // false
`,
  },
  {
    id: 'big-o',
    title: 'Big-O: how the work grows',
    topic: 'speed',
    level: 2,
    questions: ['solve'],
    keywords: ['big', 'o', 'complexity', 'time', 'space', 'fast', 'slow', 'grow', 'linear', 'quadratic', 'log'],
    explanation:
      'Big-O says how the work grows as the input grows. O(1): the same however big. O(n): one pass. O(n²): a loop in a loop. O(log n): halving each time. O(n log n): a good sort.',
    code: `$nums = range(1, 8);
$first = $nums[0];             // O(1)
$total = 0;
foreach ($nums as $n) {        // O(n)
    $total += $n;
}
$pairs = 0;
foreach ($nums as $a) {        // O(n²)
    foreach ($nums as $b) {
        $pairs++;
    }
}
`,
  },
  {
    id: 'dict-vs-list-lookup',
    title: 'Why isset is fast and in_array is slow',
    topic: 'speed',
    level: 2,
    questions: ['find', 'solve'],
    keywords: ['lookup', 'isset', 'in_array', 'hash', 'fast', 'slow', 'search', 'speed', 'keys'],
    explanation:
      'in_array() checks items one by one: O(n). isset($array[$key]) jumps straight to the key using a hash: O(1). If you look things up inside a loop, put them in an array\'s keys first.',
    code: `$list = range(1, 1000);
$slow = in_array(999, $list, true);   // looks at 999 items
$keys = array_flip($list);            // values become keys
$fast = isset($keys[999]);            // one step
`,
  },

  // ---------- Level 3: problem-solving patterns ----------
  {
    id: 'constraints',
    title: 'Reading the constraints',
    topic: 'speed',
    level: 3,
    questions: ['solve'],
    keywords: ['constraints', 'limits', 'size', 'input', 'n', 'how', 'big', 'fast', 'enough'],
    explanation:
      'The limits tell you how fast your answer must be. Up to about 1,000 items, O(n²) is fine. Up to 100,000 or more, aim for O(n) or O(n log n).',
    code: `// n <= 1,000      -> a loop in a loop (O(n²)) is fine
// n <= 100,000    -> one pass, or sort then pass (O(n log n))
// n <= 1,000,000  -> one pass with an array lookup (O(n))
$n = 100000;
$roughSteps = $n * log($n, 2);   // about 1.7 million: fine
`,
  },
  {
    id: 'brute-force',
    title: 'Brute force first, then speed it up',
    topic: 'patterns',
    level: 3,
    questions: ['solve'],
    keywords: ['brute', 'force', 'simple', 'first', 'try', 'every', 'optimize', 'slow'],
    explanation:
      'Start with the simplest answer that tries every option, even if it is slow. Once it works, look for the repeated work and remove it, usually with an array lookup, sorting, or two pointers.',
    code: `function hasPairSum($nums, $target) {
    // brute force: every pair, O(n²)
    for ($i = 0; $i < count($nums); $i++) {
        for ($j = $i + 1; $j < count($nums); $j++) {
            if ($nums[$i] + $nums[$j] === $target) return true;
        }
    }
    return false;
}

$ok = hasPairSum([2, 7, 11], 9);   // true
`,
  },
  {
    id: 'hash-map-lookup',
    title: 'Remember what you have seen',
    topic: 'patterns',
    level: 3,
    questions: ['find', 'solve'],
    keywords: ['hash', 'map', 'lookup', 'seen', 'complement', 'two', 'sum', 'remember', 'isset'],
    explanation:
      'Keep an array of what you have seen so far, keyed by value. For each new item, ask whether the partner it needs is already a key. One pass instead of a loop in a loop.',
    code: `function twoSum($nums, $target) {
    $seen = [];                        // value => index
    foreach ($nums as $i => $n) {
        if (isset($seen[$target - $n])) return [$seen[$target - $n], $i];
        $seen[$n] = $i;
    }
    return [];
}

$pair = twoSum([2, 7, 11, 15], 9);   // [0, 1]
`,
  },
  {
    id: 'counting',
    title: 'Counting with an array',
    topic: 'patterns',
    level: 3,
    questions: ['remember', 'text'],
    keywords: ['count', 'counting', 'frequency', 'tally', 'occurrences', 'array_count_values', 'letters'],
    explanation:
      'Use an array as a tally: $counts[$x] = ($counts[$x] ?? 0) + 1. array_count_values() does the whole tally in one call for a list of ints or strings.',
    code: `$counts = [];
foreach (str_split("banana") as $ch) {
    $counts[$ch] = ($counts[$ch] ?? 0) + 1;
}
// ["b" => 1, "a" => 3, "n" => 2]
$same = array_count_values(str_split("banana"));
`,
  },
  {
    id: 'running-best',
    title: 'Keeping the best so far',
    topic: 'patterns',
    level: 3,
    questions: ['find', 'remember'],
    keywords: ['best', 'max', 'min', 'running', 'so', 'far', 'track', 'highest', 'lowest'],
    explanation: 'Keep one variable with the best answer so far and update it as you go. Start it at the first item, or at INF / -INF.',
    code: `$prices = [7, 1, 5, 3, 6];
$lowest = INF;
$bestProfit = 0;
foreach ($prices as $p) {
    $lowest = min($lowest, $p);
    $bestProfit = max($bestProfit, $p - $lowest);
}
`,
  },
  {
    id: 'two-pointers',
    title: 'Two pointers',
    topic: 'patterns',
    level: 3,
    questions: ['solve', 'find'],
    keywords: ['two', 'pointers', 'left', 'right', 'ends', 'sorted', 'palindrome', 'reverse', 'meet'],
    explanation:
      'Put one index at each end and move them toward each other. On a sorted array, a sum that is too small moves the left one up; too big moves the right one down.',
    code: `$nums = [1, 3, 4, 6, 9];
$target = 10;
$l = 0;
$r = count($nums) - 1;
while ($l < $r) {
    $total = $nums[$l] + $nums[$r];
    if ($total === $target) break;
    if ($total < $target) $l++;
    else $r--;
}
`,
  },
  {
    id: 'slow-fast',
    title: 'Slow and fast pointers',
    topic: 'patterns',
    level: 3,
    questions: ['solve', 'transform'],
    keywords: ['slow', 'fast', 'pointers', 'write', 'read', 'in', 'place', 'cycle', 'tortoise', 'hare'],
    explanation:
      'Both indexes start at the front. fast reads every item; slow marks where the next kept item goes. Used to move or drop items in place, and on linked lists to find a cycle.',
    code: `$nums = [0, 1, 0, 3, 12];
$slow = 0;
for ($fast = 0; $fast < count($nums); $fast++) {
    if ($nums[$fast] !== 0) {
        [$nums[$slow], $nums[$fast]] = [$nums[$fast], $nums[$slow]];
        $slow++;
    }
}
// $nums is now [1, 3, 12, 0, 0]
`,
  },
  {
    id: 'sliding-window',
    title: 'Sliding window',
    topic: 'patterns',
    level: 3,
    questions: ['solve', 'text'],
    keywords: ['sliding', 'window', 'substring', 'subarray', 'left', 'right', 'shrink', 'grow', 'longest'],
    explanation:
      'Keep a window from $left to $right. Grow it by moving $right; when it breaks the rule, shrink it by moving $left. Each index moves forward only, so it is one pass.',
    code: `$s = "abcabcbb";
$last = [];
$left = 0;
$best = 0;
for ($right = 0; $right < strlen($s); $right++) {
    $ch = $s[$right];
    if (isset($last[$ch]) && $last[$ch] >= $left) $left = $last[$ch] + 1;
    $last[$ch] = $right;
    $best = max($best, $right - $left + 1);
}
`,
  },
  {
    id: 'stack',
    title: 'Stack ($a[] = and array_pop)',
    topic: 'patterns',
    level: 3,
    questions: ['remember', 'solve'],
    keywords: ['stack', 'push', 'pop', 'array_pop', 'last', 'in', 'first', 'out', 'brackets', 'undo', 'end'],
    explanation:
      'A stack takes items off in the reverse order they went on. $stack[] = $x pushes, array_pop($stack) pops, and end($stack) peeks at the top. Good for matching brackets and undo.',
    code: `$stack = [];
foreach (str_split("(()") as $ch) {
    if ($ch === "(") $stack[] = $ch;
    else array_pop($stack);
}
$balanced = count($stack) === 0;   // false: one ( left over
`,
  },
  {
    id: 'binary-search',
    title: 'Binary search',
    topic: 'patterns',
    level: 3,
    questions: ['find', 'solve'],
    keywords: ['binary', 'search', 'sorted', 'half', 'middle', 'mid', 'log', 'lo', 'hi'],
    explanation:
      'On a sorted array, look at the middle, then throw away the half the target cannot be in. Each step halves what is left: O(log n). Use intdiv() for the middle.',
    code: `$nums = [1, 3, 5, 7, 9, 11];
$target = 7;
$lo = 0;
$hi = count($nums) - 1;
$found = -1;
while ($lo <= $hi) {
    $mid = intdiv($lo + $hi, 2);
    if ($nums[$mid] === $target) { $found = $mid; break; }
    if ($nums[$mid] < $target) $lo = $mid + 1;
    else $hi = $mid - 1;
}
`,
  },
  {
    id: 'prefix-sum',
    title: 'Prefix sums',
    topic: 'patterns',
    level: 3,
    questions: ['transform', 'solve'],
    keywords: ['prefix', 'sum', 'running', 'total', 'cumulative', 'range', 'subarray'],
    explanation:
      'Keep running totals: $prefix[$i] is the sum of the first $i numbers. Then the sum of any stretch from $a to $b is $prefix[$b + 1] - $prefix[$a], in one step.',
    code: `$nums = [3, 1, 4, 1, 5];
$prefix = [0];
foreach ($nums as $n) {
    $prefix[] = end($prefix) + $n;
}
// sum of $nums[1..3] = 1 + 4 + 1
$middle = $prefix[4] - $prefix[1];   // 6
`,
  },
  {
    id: 'sort-first',
    title: 'Sort first',
    topic: 'patterns',
    level: 3,
    questions: ['solve'],
    keywords: ['sort', 'first', 'sorted', 'order', 'neighbors', 'duplicates', 'intervals'],
    explanation:
      'Sorting costs O(n log n) but often makes the rest easy: equal items end up next to each other, and two pointers start to work. Remember sort() changes the array in place.',
    code: `$nums = [4, 2, 4, 1];
sort($nums);           // [1, 2, 4, 4]
$hasRepeat = false;
for ($i = 1; $i < count($nums); $i++) {
    if ($nums[$i] === $nums[$i - 1]) $hasRepeat = true;
}
`,
  },
  {
    id: 'simple-sorts',
    title: 'Bubble, selection and insertion sort',
    topic: 'patterns',
    level: 3,
    questions: ['transform', 'solve'],
    keywords: ['bubble', 'selection', 'insertion', 'sort', 'swap', 'simple', 'quadratic'],
    explanation:
      'Three O(n²) sorts. Bubble swaps neighbors that are out of order. Selection finds the smallest left and swaps it into place. Insertion slides each item left until it fits.',
    code: `$nums = [5, 2, 4, 1];
for ($i = 1; $i < count($nums); $i++) {   // insertion sort
    $j = $i;
    while ($j > 0 && $nums[$j - 1] > $nums[$j]) {
        [$nums[$j - 1], $nums[$j]] = [$nums[$j], $nums[$j - 1]];
        $j--;
    }
}
`,
  },
  {
    id: 'group-by',
    title: 'Grouping into an array of arrays',
    topic: 'patterns',
    level: 3,
    questions: ['organize', 'remember'],
    keywords: ['group', 'by', 'bucket', 'key', 'anagram', 'category', 'array'],
    explanation:
      'Work out a key for each item and add the item to that key\'s list: $groups[$key][] = $item. PHP makes the inner array for you the first time. array_values() drops the keys at the end.',
    code: `$words = ["eat", "tea", "tan", "ate"];
$groups = [];
foreach ($words as $w) {
    $letters = str_split($w);
    sort($letters);
    $groups[implode("", $letters)][] = $w;
}
$lists = array_values($groups);   // [["eat", "tea", "ate"], ["tan"]]
`,
  },
  {
    id: 'recursion',
    title: 'Recursion',
    topic: 'functions',
    level: 3,
    questions: ['solve', 'repeat'],
    keywords: ['recursion', 'recursive', 'base', 'case', 'call', 'itself', 'factorial', 'stack'],
    explanation:
      'A recursive function calls itself on a smaller piece of the problem. It needs a base case that answers without calling itself, or it never stops.',
    code: `function factorial($n) {
    if ($n <= 1) return 1;            // base case
    return $n * factorial($n - 1);    // smaller problem
}

$f = factorial(5);   // 120
`,
  },
  {
    id: 'memoization',
    title: 'Memoization',
    topic: 'speed',
    level: 3,
    questions: ['solve', 'remember'],
    keywords: ['memo', 'memoization', 'cache', 'remember', 'recursion', 'repeat', 'static'],
    explanation:
      'Save each answer the first time you work it out, and look it up after that. A static variable inside the function keeps the saved answers between calls.',
    code: `function fib($n) {
    static $memo = [];
    if ($n <= 1) return $n;
    if (!isset($memo[$n])) $memo[$n] = fib($n - 1) + fib($n - 2);
    return $memo[$n];
}

$f = fib(30);   // 832040, without the memo it takes over a million calls
`,
  },
  {
    id: 'dp-1d',
    title: 'Dynamic programming in one row',
    topic: 'patterns',
    level: 3,
    questions: ['solve', 'remember'],
    keywords: ['dynamic', 'programming', 'dp', 'table', 'bottom', 'up', 'stairs', 'subproblem'],
    explanation:
      'Build the answers from the smallest up: $ways[$i] comes from answers you already have, like $ways[$i - 1] and $ways[$i - 2]. Often you only need the last two, so two variables do.',
    code: `$n = 10;
$ways = [1, 1];
for ($i = 2; $i <= $n; $i++) {
    $ways[] = $ways[$i - 1] + $ways[$i - 2];
}
$answer = $ways[$n];   // 89
`,
  },
  {
    id: 'intervals',
    title: 'Merging intervals',
    topic: 'patterns',
    level: 3,
    questions: ['solve', 'transform'],
    keywords: ['interval', 'intervals', 'merge', 'overlap', 'start', 'end', 'meeting', 'range'],
    explanation:
      'Sort by start (sort() compares arrays item by item, so it sorts by start). Then each interval either overlaps the last merged one and stretches it, or starts a new one.',
    code: `$intervals = [[8, 10], [1, 3], [2, 6]];
sort($intervals);
$merged = [];
foreach ($intervals as [$start, $end]) {
    $last = count($merged) - 1;
    if ($last >= 0 && $start <= $merged[$last][1]) $merged[$last][1] = max($merged[$last][1], $end);
    else $merged[] = [$start, $end];
}
// [[1, 6], [8, 10]]
`,
  },
  {
    id: 'graph-adjacency',
    title: 'Graphs as adjacency lists',
    topic: 'collections',
    level: 3,
    questions: ['remember', 'organize'],
    keywords: ['graph', 'adjacency', 'list', 'neighbors', 'edges', 'nodes', 'vertex', 'connected'],
    explanation:
      'Store a graph as an array from each node to the list of its neighbors. For an edge both ways, add each end to the other\'s list.',
    code: `$edges = [[0, 1], [0, 2], [1, 3]];
$neighbors = [];
foreach ($edges as [$a, $b]) {
    $neighbors[$a][] = $b;
    $neighbors[$b][] = $a;
}
$fromZero = $neighbors[0];   // [1, 2]
`,
  },

  // ---------- Level 4: going further ----------
  {
    id: 'references-vs-copies',
    title: 'Arrays are copied, objects are shared',
    topic: 'errors',
    level: 4,
    questions: ['broke', 'remember'],
    keywords: ['reference', 'copy', 'value', 'shared', 'array', 'object', 'clone', 'mutate', 'alias'],
    explanation:
      'Assigning or passing an array gives a copy, so changing it never touches the original. Objects are shared: two variables point at the same object. Use clone for a separate object.',
    code: `$a = [1, 2];
$b = $a;
$b[] = 3;          // $a is still [1, 2]

$p = new stdClass();
$p->x = 1;
$q = $p;
$q->x = 99;        // $p->x is 99 too: same object
$r = clone $p;     // a separate copy
`,
  },
  {
    id: 'by-reference',
    title: 'Passing by reference (&)',
    topic: 'functions',
    level: 4,
    questions: ['transform', 'organize'],
    keywords: ['reference', 'ampersand', 'by', 'ref', 'change', 'in', 'place', 'foreach', 'modify'],
    explanation:
      'A parameter written &$list changes the caller\'s array itself, not a copy; sort() works this way. foreach ($a as &$v) can change items in place, but unset($v) after the loop.',
    code: `function addOne(array &$nums): void {
    foreach ($nums as &$n) {
        $n++;
    }
    unset($n);   // the reference would otherwise stay tied to the last item
}

$list = [1, 2, 3];
addOne($list);   // $list is now [2, 3, 4]
`,
  },
  {
    id: 'closures',
    title: 'Closures (use)',
    topic: 'functions',
    level: 4,
    questions: ['remember', 'organize'],
    keywords: ['closure', 'use', 'capture', 'anonymous', 'function', 'counter', 'remember', 'scope'],
    explanation:
      'function () use ($x) copies $x into the closure when it is made. use (&$x) shares the variable instead, so the closure can change it. fn() => captures by value automatically.',
    code: `function makeCounter() {
    $count = 0;
    return function () use (&$count) {
        $count++;
        return $count;
    };
}

$next = makeCounter();
$a = $next();   // 1
$b = $next();   // 2
`,
  },
  {
    id: 'scope',
    title: 'Function scope',
    topic: 'functions',
    level: 4,
    questions: ['broke', 'organize'],
    keywords: ['scope', 'global', 'local', 'function', 'variable', 'outside', 'static', 'visible'],
    explanation:
      'A PHP function only sees its own variables and its parameters, never the ones outside it. Pass values in and return results out. (global $x exists, but makes code hard to follow.)',
    code: `$rate = 2;
function scaled($n, $rate) {   // $rate passed in
    return $n * $rate;
}
$x = scaled(5, $rate);   // 10
`,
  },
  {
    id: 'default-params',
    title: 'Default, named and variadic parameters',
    topic: 'functions',
    level: 4,
    questions: ['organize'],
    keywords: ['default', 'parameter', 'optional', 'named', 'arguments', 'variadic', 'rest', 'dots'],
    explanation:
      'function greet($name = "friend") gives a default. Call with names to skip some: greet(name: "Ada"). ...$nums collects any number of arguments into an array.',
    code: `function greet($name = "friend", $punct = "!") {
    return "Hello, $name$punct";
}

function total(...$nums) {
    return array_sum($nums);
}

$a = greet();                    // "Hello, friend!"
$b = greet(punct: "?");          // "Hello, friend?"
$c = total(1, 2, 3);             // 6
`,
  },
  {
    id: 'mutate-while-looping',
    title: 'Changing an array while looping over it',
    topic: 'errors',
    level: 4,
    questions: ['broke'],
    keywords: ['mutate', 'modify', 'loop', 'foreach', 'remove', 'unset', 'while', 'iterating', 'copy'],
    explanation:
      'foreach loops over a copy, so items you add during the loop are not visited, and changing $item does nothing. To drop items, build a new array, or unset($a[$i]) by key and array_values() after.',
    code: `$nums = [1, 2, 3, 4];
$kept = [];
foreach ($nums as $n) {
    if ($n % 2 === 0) $kept[] = $n;   // build a new array
}
foreach ($nums as $i => $n) {
    if ($n > 2) unset($nums[$i]);     // or unset by key
}
$nums = array_values($nums);          // [1, 2]
`,
  },
  {
    id: 'deque',
    title: 'Queues (SplQueue)',
    topic: 'helpers',
    level: 4,
    questions: ['remember', 'solve'],
    keywords: ['queue', 'deque', 'splqueue', 'enqueue', 'dequeue', 'first', 'in', 'out', 'bfs', 'array_shift'],
    explanation:
      'A queue hands items back in the order they arrived. SplQueue does it fast: enqueue() adds to the back, dequeue() takes from the front. array_shift() works too but renumbers every item.',
    code: `$queue = new SplQueue();
$queue->enqueue("a");
$queue->enqueue("b");
$first = $queue->dequeue();   // "a"
$left = count($queue);        // 1
`,
  },
  {
    id: 'class-syntax',
    title: 'Class syntax at a glance',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['class', 'syntax', 'new', 'constructor', 'property', 'method', 'this', 'arrow', 'public', 'private'],
    explanation:
      'class Name { ... } holds properties (data) and methods (functions). new Name() makes an object, __construct runs first, and $this->x reaches the object\'s own data. -> is PHP\'s dot.',
    code: `class Dog {
    public int $tricks = 0;

    public function __construct(public string $name) {}

    public function learn(): void {
        $this->tricks++;
    }
}

$rex = new Dog("Rex");
$rex->learn();
$count = $rex->tricks;   // 1
`,
  },
  {
    id: 'instances',
    title: 'Objects (instances)',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['object', 'instance', 'new', 'class', 'separate', 'each', 'copy'],
    explanation: 'Each new Name() is a separate object with its own data. Changing one never changes another, even though both come from the same class.',
    code: `class Counter {
    public int $value = 0;
}

$a = new Counter();
$b = new Counter();
$a->value = 5;
$same = $b->value;   // still 0
`,
  },
  {
    id: 'attributes',
    title: 'Properties: an object\'s data',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['property', 'attribute', 'field', 'data', 'public', 'typed', 'default', 'this'],
    explanation:
      'Properties are declared in the class with a visibility and usually a type: public int $speed = 0. Read and change them with ->. Inside methods, $this->speed is this object\'s own.',
    code: `class Car {
    public string $color = "red";
    public int $speed = 0;
}

$car = new Car();
$car->speed = 30;
$car->color = "blue";
`,
  },
  {
    id: 'methods',
    title: 'Methods and $this',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['method', 'this', 'function', 'class', 'call', 'arrow', 'behavior'],
    explanation: 'A method is a function inside a class. Call it with $obj->method(). Inside, $this is the object it was called on.',
    code: `class Account {
    public int $balance = 0;

    public function deposit(int $amount): void {
        $this->balance += $amount;
    }
}

$acct = new Account();
$acct->deposit(50);
$acct->deposit(25);   // balance is 75
`,
  },
  {
    id: 'functions-vs-methods',
    title: 'Functions vs methods',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['function', 'method', 'difference', 'standalone', 'this', 'class', 'call'],
    explanation:
      'A function stands alone and gets everything it needs as arguments: strlen($s). A method belongs to an object and works on its data: $cart->total(). Most PHP built-ins are functions.',
    code: `function area($w, $h) {
    return $w * $h;
}

class Rect {
    public function __construct(public int $w, public int $h) {}
    public function area(): int {
        return $this->w * $this->h;
    }
}

$a = area(2, 3);
$b = (new Rect(2, 3))->area();
`,
  },
  {
    id: 'classes',
    title: 'Classes',
    topic: 'objects',
    level: 4,
    questions: ['organize', 'remember'],
    keywords: ['class', 'object', 'blueprint', 'new', 'construct', 'this', 'method', 'property', 'node'],
    explanation:
      'A class is a blueprint for objects: what data each one keeps and what it can do. LeetCode\'s ListNode and TreeNode are tiny classes with a value and links to other nodes.',
    code: `class ListNode {
    public function __construct(public $val = 0, public $next = null) {}
}

$head = new ListNode(1, new ListNode(2));
$second = $head->next->val;   // 2
`,
  },
  {
    id: 'linked-list',
    title: 'Linked lists',
    topic: 'collections',
    level: 4,
    questions: ['remember', 'repeat'],
    keywords: ['linked', 'list', 'node', 'next', 'head', 'pointer', 'chain', 'listnode'],
    explanation:
      'A linked list is a chain of nodes, each holding a value and ->next, the following node (null at the end). Walk it with while ($node) { ...; $node = $node->next; }.',
    code: `class ListNode {
    public function __construct(public $val = 0, public $next = null) {}
}

$head = new ListNode(1, new ListNode(2, new ListNode(3)));
$values = [];
$node = $head;
while ($node) {
    $values[] = $node->val;
    $node = $node->next;
}
`,
  },
  {
    id: 'dummy-node',
    title: 'Dummy node',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'broke'],
    keywords: ['dummy', 'sentinel', 'node', 'head', 'linked', 'list', 'tail', 'build'],
    explanation:
      'Start a new list with a throwaway node, so adding the first real node is no different from adding the rest. Keep a $tail, attach to $tail->next, and return $dummy->next.',
    code: `class ListNode {
    public function __construct(public $val = 0, public $next = null) {}
}

$dummy = new ListNode();
$tail = $dummy;
foreach ([4, 5, 6] as $v) {
    $tail->next = new ListNode($v);
    $tail = $tail->next;
}
$head = $dummy->next;   // 4 -> 5 -> 6
`,
  },
  {
    id: 'tree-recursion',
    title: 'Trees and recursion',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'repeat'],
    keywords: ['tree', 'binary', 'recursion', 'left', 'right', 'root', 'depth', 'node', 'treenode'],
    explanation:
      'Most tree answers have the same shape: if the node is null, give the base answer; otherwise ask the left and right subtrees and combine what they say.',
    code: `class TreeNode {
    public function __construct(public $val = 0, public $left = null, public $right = null) {}
}

function depth($node) {
    if ($node === null) return 0;
    return 1 + max(depth($node->left), depth($node->right));
}

$root = new TreeNode(1, new TreeNode(2, new TreeNode(4)), new TreeNode(3));
$d = depth($root);   // 3
`,
  },
  {
    id: 'bst',
    title: 'Binary search trees',
    topic: 'patterns',
    level: 4,
    questions: ['find', 'solve'],
    keywords: ['bst', 'binary', 'search', 'tree', 'smaller', 'left', 'bigger', 'right', 'sorted'],
    explanation:
      'In a BST, everything in a node\'s left subtree is smaller and everything in its right subtree is bigger. So a search goes one way at each node, like binary search.',
    code: `class TreeNode {
    public function __construct(public $val = 0, public $left = null, public $right = null) {}
}

$root = new TreeNode(8, new TreeNode(3, new TreeNode(1), new TreeNode(6)), new TreeNode(10));
$target = 6;
$node = $root;
while ($node && $node->val !== $target) {
    $node = $target < $node->val ? $node->left : $node->right;
}
$found = $node !== null;   // true
`,
  },
  {
    id: 'bfs',
    title: 'Breadth-first search (BFS)',
    topic: 'patterns',
    level: 4,
    questions: ['find', 'solve'],
    keywords: ['bfs', 'breadth', 'first', 'search', 'queue', 'level', 'shortest', 'path', 'neighbors'],
    explanation:
      'BFS visits everything one step away, then two steps, and so on, using a queue. It finds the fewest steps to reach something and goes through a tree level by level.',
    code: `$neighbors = [0 => [1, 2], 1 => [3], 2 => [3], 3 => []];
$queue = new SplQueue();
$queue->enqueue(0);
$steps = [0 => 0];
while (!$queue->isEmpty()) {
    $node = $queue->dequeue();
    foreach ($neighbors[$node] as $next) {
        if (!isset($steps[$next])) {
            $steps[$next] = $steps[$node] + 1;
            $queue->enqueue($next);
        }
    }
}
// $steps[3] is 2
`,
  },
  {
    id: 'grid-dfs',
    title: 'Exploring a grid (flood fill)',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'repeat'],
    keywords: ['grid', 'dfs', 'flood', 'fill', 'island', 'neighbors', 'matrix', 'recursion', 'depth'],
    explanation:
      'From a cell, visit its four neighbors, and theirs, marking each so it is not visited twice. A recursive closure needs use (&$grid) to change the grid itself, not a copy.',
    code: `$grid = [
    [1, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
];
$sink = function ($r, $c) use (&$sink, &$grid) {
    if ($r < 0 || $r >= count($grid) || $c < 0 || $c >= count($grid[0]) || $grid[$r][$c] !== 1) return;
    $grid[$r][$c] = 0;
    $sink($r + 1, $c);
    $sink($r - 1, $c);
    $sink($r, $c + 1);
    $sink($r, $c - 1);
};
$sink(0, 0);   // the top-left island is gone
`,
  },
  {
    id: 'topological-sort',
    title: 'Topological sort (tasks with prerequisites)',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'organize'],
    keywords: ['topological', 'sort', 'prerequisites', 'order', 'dependencies', 'courses', 'kahn', 'indegree', 'cycle'],
    explanation:
      'Count how many unmet prerequisites each task has. Start with the tasks that have none; finishing one lowers its followers\' counts. If some tasks never reach zero, there is a cycle.',
    code: `$prereqs = [[1, 0], [2, 1]];   // [task, needs]
$n = 3;
$waiting = array_fill(0, $n, 0);
$unlocks = array_fill(0, $n, []);
foreach ($prereqs as [$task, $needs]) {
    $waiting[$task]++;
    $unlocks[$needs][] = $task;
}
$ready = array_keys($waiting, 0);
$order = [];
while ($ready) {
    $t = array_pop($ready);
    $order[] = $t;
    foreach ($unlocks[$t] as $next) {
        if (--$waiting[$next] === 0) $ready[] = $next;
    }
}
// $order is [0, 1, 2]
`,
  },
  {
    id: 'backtracking',
    title: 'Backtracking',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'repeat'],
    keywords: ['backtracking', 'choose', 'explore', 'undo', 'subsets', 'permutations', 'combinations', 'recursion'],
    explanation:
      'Build an answer one choice at a time: choose, explore the rest with recursion, then undo the choice and try the next. Saving $current saves a copy, since PHP copies arrays.',
    code: `$nums = [1, 2, 3];
$out = [];
$current = [];
$choose = function ($i) use (&$choose, &$out, &$current, $nums) {
    if ($i === count($nums)) {
        $out[] = $current;   // a copy
        return;
    }
    $choose($i + 1);              // without $nums[$i]
    $current[] = $nums[$i];       // choose
    $choose($i + 1);              // explore
    array_pop($current);          // undo
};
$choose(0);
// 8 subsets
`,
  },
  {
    id: 'heap',
    title: 'Heaps (SplMinHeap, SplPriorityQueue)',
    topic: 'collections',
    level: 4,
    questions: ['find', 'remember'],
    keywords: ['heap', 'priority', 'queue', 'splminheap', 'splmaxheap', 'splpriorityqueue', 'smallest', 'largest', 'top', 'k'],
    explanation:
      'A heap always hands back the smallest (SplMinHeap) or biggest (SplMaxHeap) item quickly: insert() and extract() take about log n steps. SplPriorityQueue pairs each item with a priority.',
    code: `$heap = new SplMinHeap();
foreach ([5, 1, 8, 3] as $n) {
    $heap->insert($n);
}
$smallest = $heap->extract();   // 1
$next = $heap->top();           // 3, still in the heap

$pq = new SplPriorityQueue();
$pq->insert("low", 1);
$pq->insert("urgent", 10);
$first = $pq->extract();        // "urgent"
`,
  },
  {
    id: 'monotonic-stack',
    title: 'Monotonic stack',
    topic: 'patterns',
    level: 4,
    questions: ['find', 'solve'],
    keywords: ['monotonic', 'stack', 'next', 'greater', 'warmer', 'increasing', 'decreasing', 'pop'],
    explanation:
      'Keep a stack whose values only go one way. When a new item breaks the order, pop until it fits: each popped item has just found its next bigger (or smaller) item.',
    code: `$temps = [73, 74, 75, 71, 76];
$wait = array_fill(0, count($temps), 0);
$stack = [];   // indexes, temperatures going down
foreach ($temps as $i => $t) {
    while ($stack && $temps[end($stack)] < $t) {
        $j = array_pop($stack);
        $wait[$j] = $i - $j;
    }
    $stack[] = $i;
}
// $wait is [1, 1, 2, 1, 0]
`,
  },
  {
    id: 'dp-table',
    title: 'Dynamic programming in a table',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'remember'],
    keywords: ['dynamic', 'programming', 'dp', 'table', 'grid', 'two', 'dimensional', 'subsequence', 'edit', 'distance'],
    explanation:
      'When an answer depends on two positions, keep a table: $dp[$i][$j] is built from cells already filled, like the one above and the one to the left. array_fill() makes the rows.',
    code: `$m = 3;
$n = 3;
$dp = array_fill(0, $m, array_fill(0, $n, 1));
for ($r = 1; $r < $m; $r++) {
    for ($c = 1; $c < $n; $c++) {
        $dp[$r][$c] = $dp[$r - 1][$c] + $dp[$r][$c - 1];
    }
}
$paths = $dp[$m - 1][$n - 1];   // 6
`,
  },
  {
    id: 'divide-and-conquer',
    title: 'Divide and conquer: merge sort and quicksort',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'transform'],
    keywords: ['divide', 'conquer', 'merge', 'sort', 'quicksort', 'split', 'half', 'pivot', 'recursion'],
    explanation:
      'Split the problem in two, solve each half with recursion, then combine. Merge sort splits in the middle and merges two sorted halves: O(n log n).',
    code: `function mergeSort($nums) {
    if (count($nums) <= 1) return $nums;
    $mid = intdiv(count($nums), 2);
    $left = mergeSort(array_slice($nums, 0, $mid));
    $right = mergeSort(array_slice($nums, $mid));
    $out = [];
    while ($left && $right) {
        $out[] = $left[0] <= $right[0] ? array_shift($left) : array_shift($right);
    }
    return array_merge($out, $left, $right);
}

$sorted = mergeSort([5, 2, 4, 1, 3]);
`,
  },
  {
    id: 'binary-search-boundary',
    title: 'Binary search for a boundary',
    topic: 'patterns',
    level: 4,
    questions: ['find', 'solve'],
    keywords: ['binary', 'search', 'boundary', 'first', 'last', 'lower', 'bound', 'insert', 'position', 'answer'],
    explanation:
      'To find the first place something becomes true, keep $lo..$hi around the answer: if mid passes, the answer is mid or before ($hi = $mid), else it is after ($lo = $mid + 1).',
    code: `$nums = [1, 3, 3, 3, 8];
$target = 3;
$lo = 0;
$hi = count($nums);
while ($lo < $hi) {
    $mid = intdiv($lo + $hi, 2);
    if ($nums[$mid] < $target) $lo = $mid + 1;
    else $hi = $mid;
}
// $lo is 1, the first 3
`,
  },
  {
    id: 'subset-sum',
    title: 'Subset sums (0/1 knapsack)',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'remember'],
    keywords: ['subset', 'sum', 'knapsack', 'partition', 'reachable', 'dp', 'target'],
    explanation:
      'Keep $can[$s]: can some of the numbers so far add up to $s? For each number, walk the sums from high to low, so the same number is not used twice.',
    code: `$nums = [1, 5, 11, 5];
$target = 11;
$can = array_fill(0, $target + 1, false);
$can[0] = true;
foreach ($nums as $n) {
    for ($s = $target; $s >= $n; $s--) {
        if ($can[$s - $n]) $can[$s] = true;
    }
}
$possible = $can[$target];   // true
`,
  },
  {
    id: 'constructor',
    title: '__construct and $this',
    topic: 'objects',
    level: 4,
    questions: ['organize', 'remember'],
    keywords: ['constructor', 'construct', 'init', 'this', 'new', 'promoted', 'property', 'setup'],
    explanation:
      '__construct runs when you write new, to set up the object\'s data. Writing public before a parameter (constructor promotion) declares the property and stores it in one go.',
    code: `class Ship {
    public array $cargo = [];

    public function __construct(public string $name, public int $capacity) {}
}

$s = new Ship("Aurora", 3);
$name = $s->name;   // "Aurora"
`,
  },
  {
    id: 'instance-vs-class',
    title: 'Instance vs static properties',
    topic: 'objects',
    level: 4,
    questions: ['remember', 'broke'],
    keywords: ['static', 'instance', 'class', 'shared', 'property', 'self', 'manifest', 'trap'],
    explanation:
      'A normal property belongs to each object. A static property belongs to the class, so every object shares one copy: self::$count or Ship::$count. Put per-object data in normal properties.',
    code: `class Ship {
    public static int $built = 0;   // shared by every Ship
    public array $manifest = [];    // each Ship has its own

    public function __construct() {
        self::$built++;
    }
}

$a = new Ship();
$b = new Ship();
$a->manifest[] = "tea";   // $b->manifest is still []
$total = Ship::$built;    // 2
`,
  },
  {
    id: 'composition',
    title: 'Composition ("has a")',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['composition', 'has', 'a', 'contains', 'part', 'object', 'inside', 'delegate'],
    explanation:
      'An object can hold other objects: a Port has a Yard, a Ship has Containers. Each class keeps its own job, and the outer one asks the inner ones to do theirs.',
    code: `class Engine {
    public function start(): string {
        return "vroom";
    }
}

class Car {
    private Engine $engine;

    public function __construct() {
        $this->engine = new Engine();   // a Car has an Engine
    }

    public function drive(): string {
        return $this->engine->start();
    }
}

$sound = (new Car())->drive();
`,
  },
  {
    id: 'inheritance',
    title: 'Inheritance and polymorphism ("is a")',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['inheritance', 'extends', 'subclass', 'parent', 'child', 'override', 'polymorphism', 'is', 'a', 'abstract'],
    explanation:
      'class Dog extends Animal gets everything Animal has and can override methods. Code that works with Animals then works with any kind of Animal, each answering in its own way.',
    code: `abstract class Animal {
    abstract public function sound(): string;
}

class Dog extends Animal {
    public function sound(): string { return "woof"; }
}

class Cat extends Animal {
    public function sound(): string { return "meow"; }
}

$sounds = array_map(fn(Animal $a) => $a->sound(), [new Dog(), new Cat()]);
`,
  },
  {
    id: 'encapsulation',
    title: 'Encapsulation (private)',
    topic: 'objects',
    level: 4,
    questions: ['organize', 'decide'],
    keywords: ['encapsulation', 'private', 'protected', 'public', 'hide', 'readonly', 'access', 'visibility'],
    explanation:
      'private properties can only be touched inside the class, so outside code has to go through methods that keep the data valid. protected also lets subclasses in. readonly can be set once.',
    code: `class Account {
    private int $balance = 0;

    public function deposit(int $amount): void {
        if ($amount <= 0) throw new InvalidArgumentException("deposit must be positive");
        $this->balance += $amount;
    }

    public function balance(): int {
        return $this->balance;
    }
}

$acct = new Account();
$acct->deposit(40);
$now = $acct->balance();   // 40
`,
  },
  {
    id: 'raise-errors',
    title: 'Throwing errors',
    topic: 'errors',
    level: 4,
    questions: ['broke', 'decide'],
    keywords: ['throw', 'exception', 'error', 'raise', 'try', 'catch', 'finally', 'invalid', 'argument'],
    explanation:
      'throw new InvalidArgumentException("...") stops the code with a message when something is wrong. try { ... } catch (Exception $e) { ... } handles it; $e->getMessage() is the text.',
    code: `function load(array $cargo, int $capacity, string $box): array {
    if (count($cargo) >= $capacity) throw new OverflowException("ship is full");
    $cargo[] = $box;
    return $cargo;
}

try {
    load(["a"], 1, "b");
} catch (OverflowException $e) {
    $why = $e->getMessage();   // "ship is full"
}
`,
  },
  {
    id: 'to-string',
    title: '__toString',
    topic: 'objects',
    level: 4,
    questions: ['organize', 'text'],
    keywords: ['tostring', 'string', 'echo', 'print', 'magic', 'method', 'text', 'equals', 'compare'],
    explanation:
      '__toString() decides what an object looks like as text, so echo $ship works. == compares two objects\' properties; === is true only for the very same object.',
    code: `class Point {
    public function __construct(public int $x, public int $y) {}

    public function __toString(): string {
        return "($this->x, $this->y)";
    }
}

$p = new Point(1, 2);
echo $p, "\\n";                     // (1, 2)
$same = $p == new Point(1, 2);     // true: same properties
$identical = $p === new Point(1, 2);   // false: different objects
`,
  },
  {
    id: 'nouns-and-verbs',
    title: 'Word problem to classes',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'organize'],
    keywords: ['nouns', 'verbs', 'design', 'classes', 'methods', 'model', 'interview', 'object', 'oriented'],
    explanation:
      'Underline the nouns in the problem: they are your classes and properties. The verbs are your methods. "A crane unloads containers from a ship" gives Crane, Container, Ship and unload().',
    code: `// "A crane unloads containers from a ship into a yard."
class Container {
    public function __construct(public string $id) {}
}

class Ship {
    public array $containers = [];
}

class Crane {
    public function unload(Ship $ship, array &$yard): void {
        while ($ship->containers) {
            $yard[] = array_pop($ship->containers);
        }
    }
}

$ship = new Ship();
$ship->containers[] = new Container("C1");
$yard = [];
(new Crane())->unload($ship, $yard);
`,
  },
  {
    id: 'single-responsibility',
    title: 'One job per class',
    topic: 'patterns',
    level: 4,
    questions: ['organize', 'solve'],
    keywords: ['single', 'responsibility', 'srp', 'one', 'job', 'design', 'split', 'class', 'clean'],
    explanation:
      'Give each class one reason to change. A Ship carries cargo; it should not also print reports or plan the yard. Small classes with one job are easier to test and to change.',
    code: `class Ship {
    public array $cargo = [];
}

class ManifestPrinter {   // printing is its own job
    public function print(Ship $ship): string {
        return implode(", ", $ship->cargo);
    }
}

$ship = new Ship();
$ship->cargo = ["tea", "silk"];
$text = (new ManifestPrinter())->print($ship);
`,
  },
  {
    id: 'super',
    title: 'parent::, the parent\'s version',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['parent', 'super', 'extends', 'override', 'constructor', 'call', 'base'],
    explanation:
      'In a subclass, parent::method() runs the parent class\'s version of a method you overrode. parent::__construct(...) lets the parent set up its part first.',
    code: `class Vehicle {
    public function __construct(public string $name) {}
    public function describe(): string {
        return $this->name;
    }
}

class Truck extends Vehicle {
    public function __construct(string $name, public int $load) {
        parent::__construct($name);
    }
    public function describe(): string {
        return parent::describe() . " carrying {$this->load}t";
    }
}

$text = (new Truck("Big Red", 12))->describe();
`,
  },
  {
    id: 'class-methods',
    title: 'Static methods',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['static', 'method', 'class', 'factory', 'self', 'double', 'colon', 'create'],
    explanation:
      'A static method belongs to the class, not to one object, so it has no $this. Call it with ClassName::method(). Handy for factories that build objects in a named way.',
    code: `class Temperature {
    public function __construct(public float $celsius) {}

    public static function fromFahrenheit(float $f): self {
        return new self(($f - 32) * 5 / 9);
    }
}

$t = Temperature::fromFahrenheit(212);   // celsius 100
`,
  },
  {
    id: 'properties',
    title: 'Property hooks (get / set)',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['property', 'hooks', 'get', 'set', 'getter', 'setter', 'computed', 'validate', 'virtual'],
    explanation:
      'New in PHP 8.4: a property can have get and set hooks, so reading it works something out and setting it can check the value first. Outside code still just writes $t->fahrenheit.',
    code: `class Temperature {
    public float $celsius = 0;

    public float $fahrenheit {
        get => $this->celsius * 9 / 5 + 32;
        set(float $value) {
            $this->celsius = ($value - 32) * 5 / 9;
        }
    }
}

$t = new Temperature();
$t->celsius = 100;
$hot = $t->fahrenheit;   // 212
$t->fahrenheit = 32;     // celsius is now 0
`,
  },
  {
    id: 'isinstance',
    title: 'Checking an object\'s class (instanceof)',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['instanceof', 'class', 'type', 'check', 'kind', 'subclass', 'get_class', 'instance'],
    explanation:
      '$x instanceof Dog is true when $x is a Dog or a kind of Dog (a subclass). get_class($x) gives the exact class name, and $x::class does the same.',
    code: `class Animal {}
class Dog extends Animal {}

$rex = new Dog();
$a = $rex instanceof Dog;      // true
$b = $rex instanceof Animal;   // true: a Dog is an Animal
$name = get_class($rex);       // "Dog"
`,
  },
  {
    id: 'clone',
    title: 'Copying an object (clone)',
    topic: 'objects',
    level: 4,
    questions: ['broke', 'organize'],
    keywords: ['clone', 'copy', 'shallow', 'deep', '__clone', 'duplicate', 'object', 'same'],
    explanation:
      '$b = $a gives a second name for the same object. clone $a makes a new object, but only one level deep: objects it holds are still shared. A __clone() method runs on the copy, so it can clone those too.',
    code: `class Engine {
    public int $hp = 100;
}

class Car {
    public Engine $engine;

    public function __construct() {
        $this->engine = new Engine();
    }

    public function __clone() {
        $this->engine = clone $this->engine;   // give the copy its own engine
    }
}

$a = new Car();
$b = clone $a;   // $b->engine is now a different Engine
`,
  },
  {
    id: 'magic-methods',
    title: 'Magic methods (__get, __set, __invoke)',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['magic', '__get', '__set', '__isset', '__invoke', '__call', 'dynamic', 'property', 'callable'],
    explanation:
      'Methods named with two underscores run when PHP needs them: __get when you read a property that isn\'t there, __set when you write one, __isset for isset(), __invoke when the object is called like a function.',
    code: `class Settings {
    private array $data = [];

    public function __get(string $name) {
        return $this->data[$name] ?? null;
    }

    public function __set(string $name, $value): void {
        $this->data[$name] = $value;
    }
}

$s = new Settings();
$s->theme = "dark";   // runs __set("theme", "dark")
$t = $s->theme;       // runs __get("theme"): "dark"
`,
  },
]
