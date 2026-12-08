import { nameAt, type Builtin, type BuiltinHit } from './builtins'

// Short explanations of PHP's built-in functions and classes, shown when hovering one in the editor.
// Each links to the PHP glossary entry (phpCards.ts) that teaches it in context.

const fn = (name: string, signature: string, summary: string, example: string, card?: string): Builtin => ({
  name,
  signature,
  summary,
  example,
  card,
})

/** Functions and language constructs, called by name: count($a), isset($x). */
export const PHP_FUNCTIONS: Builtin[] = [
  // Output and types
  fn('echo', 'echo $a, $b, ...', 'Writes text out, with no line break of its own: add "\\n". Arrays show only as the word Array.', 'echo "total: ", 42, "\\n";', 'echo'),
  fn('print_r', 'print_r($value)', 'Writes a readable view of a value, arrays and objects included.', 'print_r([1, 2]);', 'echo'),
  fn('var_dump', 'var_dump($value)', 'Writes a value with its type, like int(3) or string(2) "hi".', 'var_dump(3.0);  // float(3)', 'types'),
  fn('var_export', 'var_export($value, true)', 'The value written as PHP code; with true it returns the text instead of writing it.', "var_export([1, 2], true)  // \"array (\\n  0 => 1, ...\"", 'echo'),
  fn('printf', 'printf($format, ...$values)', 'Writes formatted text: %d whole number, %s text, %.2f two decimals.', 'printf("%s has %d\\n", "Ada", 3);', 'interpolation'),
  fn('sprintf', 'sprintf($format, ...$values)', 'Like printf, but returns the text instead of writing it.', 'sprintf("%.2f", 3.14159)  // "3.14"', 'interpolation'),
  fn('get_debug_type', 'get_debug_type($value)', 'The type of a value as text: "int", "float", "string", "array", "null" or a class name.', 'get_debug_type(2.5)  // "float"', 'types'),
  fn('gettype', 'gettype($value)', 'The type as text, older style: "integer", "double", "string", "array"...', 'gettype(1)  // "integer"', 'types'),
  fn('is_int', 'is_int($value)', 'True if the value is an int.', 'is_int(5)  // true', 'types'),
  fn('is_string', 'is_string($value)', 'True if the value is a string.', 'is_string("5")  // true', 'types'),
  fn('is_array', 'is_array($value)', 'True if the value is an array.', 'is_array([])  // true', 'types'),
  fn('is_numeric', 'is_numeric($value)', 'True for numbers and for strings that look like one, like "42".', 'is_numeric("4.2")  // true', 'types'),
  fn('is_null', 'is_null($value)', 'True if the value is null. $x === null says the same.', 'is_null(null)  // true', 'types'),
  fn('intval', 'intval($value)', 'The value as an int: "42" becomes 42, 3.9 becomes 3.', 'intval("42")  // 42', 'types'),
  fn('strval', 'strval($value)', 'The value as a string.', 'strval(42)  // "42"', 'types'),
  fn('isset', 'isset($x, ...)', 'True if the variable or key exists and is not null, with no warning. The fast way to check an array key.', 'isset($ages["Ada"])  // true or false', 'dicts'),
  fn('empty', 'empty($x)', 'True if the variable is missing or falsy (0, "", "0", [], null), with no warning.', 'empty([])  // true', 'truthiness'),
  fn('unset', 'unset($x)', 'Removes a variable, or a key from an array.', 'unset($ages["Ada"]);', 'dicts'),
  // Math
  fn('intdiv', 'intdiv($a, $b)', 'Whole-number division: the result without the remainder.', 'intdiv(7, 2)  // 3', 'math'),
  fn('abs', 'abs($x)', 'The distance from zero: negative numbers become positive.', 'abs(-5)  // 5', 'math'),
  fn('floor', 'floor($x)', 'Rounds down. It returns a float, so wrap it in (int) or use intdiv for whole numbers.', 'floor(3.7)  // 3.0', 'math'),
  fn('ceil', 'ceil($x)', 'Rounds up. It returns a float.', 'ceil(3.2)  // 4.0', 'math'),
  fn('round', 'round($x, $digits = 0)', 'Rounds to the nearest (halves go away from zero).', 'round(2.5)  // 3.0', 'math'),
  fn('sqrt', 'sqrt($x)', 'The square root, as a float.', 'sqrt(16)  // 4.0', 'math'),
  fn('pow', 'pow($base, $exp)', 'base to the power of exp, the same as $base ** $exp.', 'pow(2, 5)  // 32', 'math'),
  fn('max', 'max($array) or max($a, $b, ...)', 'The biggest value, from one array or from several values. An empty array is an error.', 'max([3, 9, 2])  // 9\nmax(4, 7)  // 7', 'min-max-sum'),
  fn('min', 'min($array) or min($a, $b, ...)', 'The smallest value, from one array or from several values.', 'min([3, 9, 2])  // 2', 'min-max-sum'),
  fn('rand', 'rand($min, $max)', 'A random whole number from min to max, both included.', 'rand(1, 6)  // a dice roll', 'math'),
  // Arrays
  fn('count', 'count($array)', 'How many items an array (or a Countable object, like SplQueue) holds.', 'count([3, 1, 4])  // 3', 'min-max-sum'),
  fn('array_sum', 'array_sum($array)', 'All the numbers added up.', 'array_sum([1, 2, 3])  // 6', 'min-max-sum'),
  fn('array_product', 'array_product($array)', 'All the numbers multiplied together.', 'array_product([2, 3, 4])  // 24', 'min-max-sum'),
  fn('array_push', 'array_push($array, ...$items)', 'Adds items to the end, changing the array. $array[] = $x does the same for one item.', 'array_push($stack, 5);', 'lists'),
  fn('array_pop', 'array_pop($array)', 'Takes the last item off and returns it (null if empty). Stack-style.', 'array_pop($stack)  // the last item', 'stack'),
  fn('array_shift', 'array_shift($array)', 'Takes the first item off and returns it. It renumbers every item, so it is slow on big arrays: SplQueue is faster.', 'array_shift($queue)  // the first item', 'deque'),
  fn('array_unshift', 'array_unshift($array, ...$items)', 'Adds items to the front, changing the array.', 'array_unshift($nums, 0);', 'lists'),
  fn('array_slice', 'array_slice($array, $start, $length = null)', 'A copy of part of the array. Negative start counts from the end.', 'array_slice([1, 2, 3, 4], 1, 2)  // [2, 3]', 'slicing'),
  fn('array_splice', 'array_splice($array, $start, $length, $replacement = [])', 'Removes items (and can insert new ones) in place; returns the removed ones.', 'array_splice($nums, 1, 2);', 'slicing'),
  fn('array_merge', 'array_merge(...$arrays)', 'One array made of several. List items are renumbered; string keys from later arrays win.', 'array_merge([1], [2, 3])  // [1, 2, 3]', 'spread'),
  fn('array_reverse', 'array_reverse($array)', 'A reversed copy.', 'array_reverse([1, 2, 3])  // [3, 2, 1]', 'lists'),
  fn('array_map', 'array_map($callback, $array)', 'A new array with the function applied to each item. The function comes first.', 'array_map(fn($n) => $n * 2, [1, 2])  // [2, 4]', 'map-filter'),
  fn('array_filter', 'array_filter($array, $callback)', 'Keeps the items the function says yes to, with their old keys. array_values() renumbers them.', 'array_filter([1, 2, 3], fn($n) => $n > 1)  // [1 => 2, 2 => 3]', 'map-filter'),
  fn('array_reduce', 'array_reduce($array, $callback, $initial)', 'Combines the items into one value, carrying a running result.', 'array_reduce([1, 2, 3], fn($c, $n) => $c + $n, 0)  // 6', 'reduce'),
  fn('array_find', 'array_find($array, $callback)', 'PHP 8.4: the first item the function says yes to, or null.', 'array_find([3, 12], fn($n) => $n > 10)  // 12', 'find-some-every'),
  fn('array_any', 'array_any($array, $callback)', 'PHP 8.4: true if the function says yes to any item.', 'array_any([1, 2], fn($n) => $n > 1)  // true', 'find-some-every'),
  fn('array_all', 'array_all($array, $callback)', 'PHP 8.4: true if the function says yes to every item.', 'array_all([1, 2], fn($n) => $n > 0)  // true', 'find-some-every'),
  fn('in_array', 'in_array($needle, $array, true)', 'True if the value is one of the items. It checks each item, so it is O(n); pass true to compare with ===.', 'in_array(4, [3, 4], true)  // true', 'membership'),
  fn('array_search', 'array_search($needle, $array, true)', 'The key of the first item equal to the value, or false.', 'array_search("b", ["a", "b"])  // 1', 'membership'),
  fn('array_key_exists', 'array_key_exists($key, $array)', 'True if the key is there, even when its value is null.', 'array_key_exists("a", ["a" => null])  // true', 'membership'),
  fn('array_keys', 'array_keys($array)', 'A list of the keys.', 'array_keys(["a" => 1, "b" => 2])  // ["a", "b"]', 'dict-loops'),
  fn('array_values', 'array_values($array)', 'A list of the values, numbered from 0 again.', 'array_values([3 => "x"])  // ["x"]', 'dict-loops'),
  fn('array_flip', 'array_flip($array)', 'Swaps keys and values: a list becomes a lookup of its items.', 'array_flip(["a", "b"])  // ["a" => 0, "b" => 1]', 'sets'),
  fn('array_unique', 'array_unique($array)', 'Drops repeated values, keeping the first key of each.', 'array_unique([1, 1, 2])  // [0 => 1, 2 => 2]', 'sets'),
  fn('array_count_values', 'array_count_values($array)', 'Counts how often each value appears.', 'array_count_values(["a", "b", "a"])  // ["a" => 2, "b" => 1]', 'counting'),
  fn('array_fill', 'array_fill($start, $count, $value)', 'An array of count copies of value, with keys from start.', 'array_fill(0, 3, 0)  // [0, 0, 0]', 'dp-table'),
  fn('array_combine', 'array_combine($keys, $values)', 'An array using one list as keys and the other as values.', 'array_combine(["a", "b"], [1, 2])  // ["a" => 1, "b" => 2]', 'dicts'),
  fn('array_column', 'array_column($rows, $column)', 'The values of one column from a list of rows.', 'array_column([["id" => 1], ["id" => 2]], "id")  // [1, 2]', 'dicts'),
  fn('range', 'range($start, $end, $step = 1)', 'An array counting from start to end, both included.', 'range(1, 5)  // [1, 2, 3, 4, 5]', 'for-count'),
  fn('end', 'end($array)', 'The last item (it also moves the array\'s internal pointer). A quick way to peek at a stack\'s top.', 'end([1, 2, 3])  // 3', 'stack'),
  fn('array_key_last', 'array_key_last($array)', 'The last key, or null if empty.', 'array_key_last([5, 6])  // 1', 'lists'),
  fn('sort', 'sort($array)', 'Sorts the array in place, smallest first, and renumbers it. It returns true, not the array.', 'sort($nums);', 'sorting'),
  fn('rsort', 'rsort($array)', 'Sorts in place, biggest first.', 'rsort($nums);', 'sorting'),
  fn('usort', 'usort($array, $compare)', 'Sorts in place using your function: return <0, 0 or >0. The spaceship $a <=> $b does it.', 'usort($words, fn($a, $b) => strlen($a) <=> strlen($b));', 'sorting'),
  fn('asort', 'asort($array)', 'Sorts by value in place, keeping each key with its value.', 'asort($ages);', 'sorting'),
  fn('arsort', 'arsort($array)', 'Sorts by value, biggest first, keeping the keys.', 'arsort($counts);', 'sorting'),
  fn('ksort', 'ksort($array)', 'Sorts by key in place.', 'ksort($ages);', 'sorting'),
  // Strings
  fn('strlen', 'strlen($string)', 'How many bytes the string has: its length, for plain English text.', 'strlen("hello")  // 5', 'strings'),
  fn('str_split', 'str_split($string, $length = 1)', 'The string cut into an array of letters (or chunks of length).', 'str_split("abc")  // ["a", "b", "c"]', 'strings'),
  fn('substr', 'substr($string, $start, $length = null)', 'Part of the string. Negative start counts from the end.', 'substr("hello", 1, 3)  // "ell"', 'slicing'),
  fn('strpos', 'strpos($haystack, $needle)', 'Where the text first appears, or false. Check with === false, since 0 is a real position.', 'strpos("hello", "l")  // 2', 'string-methods'),
  fn('str_contains', 'str_contains($haystack, $needle)', 'True if the text appears anywhere.', 'str_contains("hello", "ell")  // true', 'string-methods'),
  fn('str_starts_with', 'str_starts_with($haystack, $prefix)', 'True if the text begins with prefix.', 'str_starts_with("script.php", "script")  // true', 'string-methods'),
  fn('str_ends_with', 'str_ends_with($haystack, $suffix)', 'True if the text ends with suffix.', 'str_ends_with("script.php", ".php")  // true', 'string-methods'),
  fn('str_replace', 'str_replace($search, $replace, $subject)', 'A copy with every match replaced.', 'str_replace("a", "o", "banana")  // "bonono"', 'string-methods'),
  fn('str_repeat', 'str_repeat($string, $times)', 'The text repeated.', 'str_repeat("ab", 3)  // "ababab"', 'string-methods'),
  fn('str_pad', 'str_pad($string, $length, $pad, STR_PAD_LEFT)', 'Pads the text to a length.', 'str_pad("7", 3, "0", STR_PAD_LEFT)  // "007"', 'string-methods'),
  fn('strrev', 'strrev($string)', 'The string backwards.', 'strrev("abc")  // "cba"', 'strings'),
  fn('strtolower', 'strtolower($string)', 'A lowercase copy.', 'strtolower("Hi")  // "hi"', 'string-methods'),
  fn('strtoupper', 'strtoupper($string)', 'An uppercase copy.', 'strtoupper("hi")  // "HI"', 'string-methods'),
  fn('ucfirst', 'ucfirst($string)', 'A copy with the first letter in uppercase.', 'ucfirst("ada")  // "Ada"', 'string-methods'),
  fn('trim', 'trim($string)', 'A copy without spaces (and line breaks) at either end.', 'trim("  hi  ")  // "hi"', 'string-methods'),
  fn('explode', 'explode($separator, $string)', 'Splits text into an array at each separator.', 'explode(",", "a,b,c")  // ["a", "b", "c"]', 'string-methods'),
  fn('implode', 'implode($glue, $array)', 'Joins the items into one string with glue between.', 'implode("-", ["a", "b"])  // "a-b"', 'string-methods'),
  fn('ord', 'ord($char)', 'The number for a character.', 'ord("a")  // 97', 'strings'),
  fn('chr', 'chr($code)', 'The character for a number.', 'chr(97)  // "a"', 'strings'),
  fn('ctype_digit', 'ctype_digit($string)', 'True if every character is 0-9.', 'ctype_digit("123")  // true', 'strings'),
  fn('ctype_alpha', 'ctype_alpha($string)', 'True if every character is a letter.', 'ctype_alpha("abc")  // true', 'strings'),
  fn('ctype_alnum', 'ctype_alnum($string)', 'True if every character is a letter or digit.', 'ctype_alnum("a1")  // true', 'strings'),
  fn('json_encode', 'json_encode($value)', 'Turns arrays and objects into JSON text.', 'json_encode(["a" => 1])  // \'{"a":1}\'', 'json'),
  fn('json_decode', 'json_decode($json, true)', 'Reads JSON text; with true you get arrays back, not objects.', 'json_decode("[1, 2]", true)  // [1, 2]', 'json'),
  // Objects
  fn('get_class', 'get_class($object)', 'The name of the object\'s class.', 'get_class(new SplStack())  // "SplStack"', 'isinstance'),
  fn('method_exists', 'method_exists($object, $name)', 'True if the object (or class) has a method with that name.', 'method_exists($ship, "load")', 'methods'),
  fn('property_exists', 'property_exists($object, $name)', 'True if the class declares that property.', 'property_exists($ship, "cargo")', 'attributes'),
  fn('spl_object_id', 'spl_object_id($object)', 'A number that stays the same for one object while it exists: tells objects apart.', 'spl_object_id($a) === spl_object_id($b)', 'references-vs-copies'),
  // Built-in classes, made with new
  fn('SplStack', 'new SplStack()', 'A stack object: push() adds, pop() takes the newest, top() peeks. A plain array with [] and array_pop does the same.', '$s = new SplStack();\n$s->push(1);\n$s->pop();  // 1', 'stack'),
  fn('SplQueue', 'new SplQueue()', 'A queue: enqueue() adds to the back, dequeue() takes from the front, both fast.', '$q = new SplQueue();\n$q->enqueue("a");\n$q->dequeue();  // "a"', 'deque'),
  fn('SplMinHeap', 'new SplMinHeap()', 'A heap that hands back the smallest item first: insert() and extract(), about log n steps each.', '$h = new SplMinHeap();\n$h->insert(5);\n$h->insert(1);\n$h->extract();  // 1', 'heap'),
  fn('SplMaxHeap', 'new SplMaxHeap()', 'A heap that hands back the biggest item first.', '$h = new SplMaxHeap();\n$h->insert(5);\n$h->top();  // 5', 'heap'),
  fn('SplPriorityQueue', 'new SplPriorityQueue()', 'Items with priorities: insert($item, $priority), and extract() gives the highest priority first.', '$pq = new SplPriorityQueue();\n$pq->insert("job", 3);', 'heap'),
  fn('SplObjectStorage', 'new SplObjectStorage()', 'A set of objects: attach() adds, contains() checks, detach() removes.', '$seen = new SplObjectStorage();\n$seen->attach($node);', 'sets'),
  fn('SplFixedArray', 'new SplFixedArray($size)', 'An array with a fixed number of slots, all null to start.', '$a = new SplFixedArray(3);', 'lists'),
  fn('ArrayObject', 'new ArrayObject($array)', 'An array wrapped in an object, so it is shared rather than copied.', '$a = new ArrayObject([1, 2]);', 'references-vs-copies'),
  fn('stdClass', 'new stdClass()', 'An empty object you can add properties to on the fly.', '$p = new stdClass();\n$p->x = 3;', 'array-vs-object'),
  fn('Exception', 'new Exception($message)', 'An error to throw. getMessage() gives the text back in a catch.', 'throw new Exception("out of stock");', 'raise-errors'),
  fn('InvalidArgumentException', 'new InvalidArgumentException($message)', 'The exception for a bad argument: the caller passed something the function can\'t use.', 'throw new InvalidArgumentException("weight must be positive");', 'raise-errors'),
]

/** Methods of the built-in classes, found after -> (only names that read clearly whatever they're called on). */
export const PHP_METHODS: Builtin[] = [
  fn('enqueue', '$queue->enqueue($item)', 'Adds an item to the back of an SplQueue.', '$q->enqueue("a");', 'deque'),
  fn('dequeue', '$queue->dequeue()', 'Takes the item at the front of an SplQueue off and returns it.', '$q->dequeue()  // the oldest item', 'deque'),
  fn('isEmpty', '$collection->isEmpty()', 'True if the SplQueue, SplStack or heap holds nothing.', 'while (!$q->isEmpty()) { ... }', 'deque'),
  fn('extract', '$heap->extract()', 'Takes the top item off a heap (smallest for SplMinHeap, biggest for SplMaxHeap) and returns it.', '$h->extract()', 'heap'),
  fn('insert', '$heap->insert($item)', 'Adds an item to a heap (SplPriorityQueue also takes a priority).', '$h->insert(5);', 'heap'),
  fn('top', '$heap->top()', 'The top item of a heap or SplStack, without taking it off.', '$h->top()', 'heap'),
  fn('attach', '$storage->attach($object)', 'Adds an object to an SplObjectStorage.', '$seen->attach($node);', 'sets'),
  fn('contains', '$storage->contains($object)', 'True if the SplObjectStorage holds that very object.', '$seen->contains($node)', 'sets'),
  fn('detach', '$storage->detach($object)', 'Removes an object from an SplObjectStorage.', '$seen->detach($node);', 'sets'),
  fn('getMessage', '$e->getMessage()', 'The text an exception was thrown with.', 'catch (Exception $e) { echo $e->getMessage(); }', 'raise-errors'),
]

const FUNCTIONS = new Map(PHP_FUNCTIONS.map((b) => [b.name.toLowerCase(), b]))
const METHODS = new Map(PHP_METHODS.map((b) => [b.name, b]))
// Language constructs that need no brackets after them.
const CONSTRUCTS = new Set(['echo', 'print'])

/**
 * The PHP built-in under the given 0-based column of a line of code, if any. Function names
 * count only when called (or, for classes, made with new), and match whatever their case, as in
 * PHP. Variables start with $, so they never match.
 */
export function phpBuiltinAt(line: string, column: number): BuiltinHit | null {
  const hit = nameAt(line, column, 'php')
  if (!hit || hit.name.startsWith('$')) return null
  const { name, start, end } = hit
  if (hit.afterDot) {
    const builtin = METHODS.get(name)
    return builtin && /^\s*\(/.test(line.slice(end)) ? { builtin, start, end } : null
  }
  const before = line.slice(0, start).trimEnd()
  // function count(...) or class SplQueue is the learner's own name.
  if (/(^|[^\w$])(function|class|fn)$/.test(before)) return null
  const builtin = FUNCTIONS.get(name.toLowerCase())
  if (!builtin) return null
  const called = /^\s*\(/.test(line.slice(end)) || /(^|[^\w$])new$/i.test(before) || CONSTRUCTS.has(name.toLowerCase())
  return called ? { builtin, start, end } : null
}
