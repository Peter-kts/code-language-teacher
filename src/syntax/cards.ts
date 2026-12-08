import type { Language } from '../types'
import type { SqlQuestion } from '../sql/cards'
import type { SqlTopic } from '../sql/problems'
import { JS_CARDS } from './jsCards'
import { PHP_CARDS } from './phpCards'

// The glossary: terms with a short explanation and an example to insert, one set per language
// (the JavaScript set is in jsCards.ts, the PHP set in phpCards.ts).
// Each entry is tagged three ways, so the panel can group it by topic, by learning path or by question.
// Within a level, entries are listed in the order they're meant to be learned.

/** What kind of thing a term is, like a textbook's table of contents. */
export type Topic = 'basics' | 'collections' | 'helpers' | 'control' | 'functions' | 'objects' | 'errors' | 'patterns' | 'speed'

/** Where a term sits on the learning path, from first steps (1) to going further (4). */
export type Level = 1 | 2 | 3 | 4

/** The question a learner might be asking when they need this term. */
export type Question = 'repeat' | 'decide' | 'remember' | 'find' | 'transform' | 'text' | 'organize' | 'solve' | 'broke'

export interface SyntaxCard {
  id: string
  title: string
  /** SQL cards use SQL's own topics and questions (src/sql/cards.ts). */
  topic: Topic | SqlTopic
  level: Level
  questions: (Question | SqlQuestion)[]
  keywords: string[]
  explanation: string
  code: string
}

export const TOPICS: { id: Topic; label: string }[] = [
  { id: 'basics', label: 'Basics' },
  { id: 'control', label: 'Control flow' },
  { id: 'collections', label: 'Collections' },
  { id: 'helpers', label: 'Built-in helpers' },
  { id: 'functions', label: 'Functions' },
  { id: 'objects', label: 'Classes and objects' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'speed', label: 'Speed (Big-O)' },
  { id: 'errors', label: 'Errors and gotchas' },
]

export const LEVELS: { id: Level; label: string }[] = [
  { id: 1, label: '1. First steps' },
  { id: 2, label: '2. Working with collections' },
  { id: 3, label: '3. Problem-solving patterns' },
  { id: 4, label: '4. Going further' },
]

export const QUESTIONS: { id: Question; label: string }[] = [
  { id: 'remember', label: 'Keep track of things' },
  { id: 'repeat', label: 'Repeat something' },
  { id: 'decide', label: 'Make a decision' },
  { id: 'find', label: 'Find something fast' },
  { id: 'transform', label: 'Change or combine items' },
  { id: 'text', label: 'Work with text' },
  { id: 'organize', label: 'Organize my code' },
  { id: 'solve', label: 'Plan a solution' },
  { id: 'broke', label: 'Something broke' },
]

export const PYTHON_CARDS: SyntaxCard[] = [
  // ---------- Level 1: first steps ----------
  {
    id: 'variables',
    title: 'Variables and assignment',
    topic: 'basics',
    level: 1,
    questions: ['remember'],
    keywords: ['variable', 'assign', 'assignment', 'name', 'equals', 'store'],
    explanation: '= stores a value under a name. Assigning again replaces the old value.',
    code: 'age = 12\nname = "Ada"\nage = age + 1\n',
  },
  {
    id: 'types',
    title: 'Numbers, strings, booleans and None',
    topic: 'basics',
    level: 1,
    questions: ['remember'],
    keywords: ['type', 'types', 'int', 'float', 'str', 'string', 'bool', 'boolean', 'none', 'true', 'false'],
    explanation: 'int is a whole number, float has a decimal point, str is text, bool is True or False, and None means "nothing yet".',
    code: 'count = 3\nprice = 2.5\nword = "hi"\ndone = False\nanswer = None\nkind = type(price)\n',
  },
  {
    id: 'math',
    title: 'Math operators',
    topic: 'basics',
    level: 1,
    questions: ['transform'],
    keywords: ['math', 'add', 'subtract', 'multiply', 'divide', 'modulo', 'remainder', 'power', 'floor', 'operator'],
    explanation: '/ always gives a float, // drops the remainder, % gives the remainder, ** is a power.',
    code: 'a = 7 / 2    # 3.5\nb = 7 // 2   # 3\nc = 7 % 2    # 1, so 7 is odd\nd = 2 ** 5   # 32\n',
  },
  {
    id: 'augmented',
    title: 'Updating a variable (+=)',
    topic: 'basics',
    level: 1,
    questions: ['remember', 'repeat'],
    keywords: ['plus', 'equals', 'increment', 'add', 'update', 'counter', 'augmented'],
    explanation: 'total += n is short for total = total + n. There is also -=, *= and //=.',
    code: 'total = 0\nfor n in [4, 8, 15]:\n    total += n\n',
  },
  {
    id: 'print',
    title: 'print and f-strings',
    topic: 'basics',
    level: 1,
    questions: ['text'],
    keywords: ['print', 'output', 'fstring', 'f', 'format', 'show', 'display'],
    explanation: 'print writes to the console. Put f before a string to drop values into it with {braces}.',
    code: 'name = "Ada"\nscore = 42\nprint("hello")\nprint(f"{name} scored {score}")\n',
  },
  {
    id: 'comments',
    title: 'Comments',
    topic: 'basics',
    level: 1,
    questions: ['organize'],
    keywords: ['comment', 'hash', 'note', 'explain'],
    explanation: 'Everything after # on a line is ignored by Python. Use comments to say why, not what.',
    code: '# the partner we need to reach the target\nneed = 9 - 2\n',
  },
  {
    id: 'comparisons',
    title: 'Comparisons',
    topic: 'basics',
    level: 1,
    questions: ['decide'],
    keywords: ['compare', 'comparison', 'equal', 'equals', 'greater', 'less', 'not', 'condition'],
    explanation: '== checks equality (= assigns). Also != , <, <=, > and >=. Each gives True or False.',
    code: 'x = 7\nis_seven = x == 7\nbig = x > 10\nin_range = 0 <= x < 10\n',
  },
  {
    id: 'boolean-logic',
    title: 'and, or, not',
    topic: 'basics',
    level: 1,
    questions: ['decide'],
    keywords: ['and', 'or', 'not', 'boolean', 'logic', 'condition', 'combine'],
    explanation: 'and needs both sides True, or needs either, not flips it.',
    code: 'age = 15\nteen = age >= 13 and age <= 19\nweekend = False\nfree = weekend or age < 5\nbusy = not weekend\n',
  },
  {
    id: 'if-elif-else',
    title: 'If / elif / else',
    topic: 'control',
    level: 1,
    questions: ['decide'],
    keywords: ['if', 'else', 'elif', 'condition', 'branch'],
    explanation: 'Checks conditions top to bottom and runs the first block that matches.',
    code: 'x = 7\nif x > 10:\n    size = "big"\nelif x > 5:\n    size = "medium"\nelse:\n    size = "small"\n',
  },
  {
    id: 'for-list',
    title: 'For loop over a list',
    topic: 'control',
    level: 1,
    questions: ['repeat'],
    keywords: ['for', 'loop', 'iterate', 'each', 'array', 'list'],
    explanation: 'Visits each item in order. The loop variable holds the item itself, not its index.',
    code: 'nums = [4, 8, 15]\nfor n in nums:\n    print(n)\n',
  },
  {
    id: 'range',
    title: 'range',
    topic: 'helpers',
    level: 1,
    questions: ['repeat'],
    keywords: ['range', 'count', 'numbers', 'step', 'times', 'loop'],
    explanation: 'range(stop) counts from 0 up to, but not including, stop. range(start, stop, step) can skip or count down.',
    code: 'for i in range(3):\n    print(i)          # 0 1 2\n\nfor i in range(10, 0, -3):\n    print(i)          # 10 7 4 1\n',
  },
  {
    id: 'for-index',
    title: 'For loop with an index',
    topic: 'control',
    level: 1,
    questions: ['repeat'],
    keywords: ['for', 'loop', 'index', 'range', 'len', 'enumerate', 'i'],
    explanation: 'Use range(len(...)) when you need the position, or enumerate to get both.',
    code: 'nums = [4, 8, 15]\nfor i in range(len(nums)):\n    print(i, nums[i])\n\nfor i, n in enumerate(nums):\n    print(i, n)\n',
  },
  {
    id: 'while',
    title: 'While loop',
    topic: 'control',
    level: 1,
    questions: ['repeat'],
    keywords: ['while', 'loop', 'until', 'condition'],
    explanation: 'Repeats as long as the condition is true. Remember to change something so it ends.',
    code: 'count = 3\nwhile count > 0:\n    print(count)\n    count -= 1\n',
  },
  {
    id: 'break-continue',
    title: 'break and continue',
    topic: 'control',
    level: 1,
    questions: ['repeat'],
    keywords: ['break', 'continue', 'stop', 'skip', 'exit', 'loop'],
    explanation: 'break leaves the loop right away. continue skips the rest of this pass and goes to the next item.',
    code: 'for n in [3, -1, 4, 0, 5]:\n    if n < 0:\n        continue      # skip negatives\n    if n == 0:\n        break         # stop at the first zero\n    print(n)\n',
  },
  {
    id: 'functions',
    title: 'Functions',
    topic: 'functions',
    level: 1,
    questions: ['organize'],
    keywords: ['function', 'def', 'return', 'method', 'arguments'],
    explanation: 'def names a block of code that takes inputs and can return a result.',
    code: 'def total(xs):\n    s = 0\n    for x in xs:\n        s += x\n    return s\n\nresult = total([1, 2, 3])\n',
  },
  {
    id: 'return-vs-print',
    title: 'return vs print',
    topic: 'functions',
    level: 1,
    questions: ['organize', 'broke'],
    keywords: ['return', 'print', 'difference', 'result', 'output', 'none'],
    explanation: 'print only shows a value. return hands it back to the caller, which is what the tests check.',
    code: 'def shows(x):\n    print(x * 2)\n\ndef gives(x):\n    return x * 2\n\na = shows(5)   # prints 10, but a is None\nb = gives(5)   # b is 10\n',
  },

  // ---------- Level 2: working with collections ----------
  {
    id: 'lists',
    title: 'Lists',
    topic: 'collections',
    level: 2,
    questions: ['remember'],
    keywords: ['list', 'array', 'append', 'pop', 'slice', 'length'],
    explanation: 'Lists are ordered and mutable. Index from 0; negative indexes count from the end.',
    code: 'a = [3, 1, 2]\na.append(5)\nlast = a.pop()\nfirst = a[0]\nend = a[-1]\nmiddle = a[1:3]\nsize = len(a)\n',
  },
  {
    id: 'slicing',
    title: 'Indexing and slicing',
    topic: 'collections',
    level: 2,
    questions: ['find', 'text'],
    keywords: ['index', 'slice', 'slicing', 'colon', 'reverse', 'sublist', 'substring', 'negative'],
    explanation: 'a[start:stop] takes items from start up to, not including, stop. Leave a side out to go to the end; a[::-1] is reversed.',
    code: 'a = [10, 20, 30, 40, 50]\nfirst_two = a[:2]     # [10, 20]\nlast_two = a[-2:]     # [40, 50]\nevery_other = a[::2]  # [10, 30, 50]\nbackwards = a[::-1]\n',
  },
  {
    id: 'strings',
    title: 'Strings',
    topic: 'collections',
    level: 2,
    questions: ['text'],
    keywords: ['string', 'str', 'text', 'char', 'character', 'letter', 'word'],
    explanation: 'A string is a sequence of characters. You can index, slice and loop over it like a list, but you cannot change it in place.',
    code: 'word = "hello"\nfirst = word[0]\nfor ch in word:\n    print(ch)\nshout = word.upper()\n',
  },
  {
    id: 'string-methods',
    title: 'split, join, strip, lower',
    topic: 'collections',
    level: 2,
    questions: ['text', 'transform'],
    keywords: ['split', 'join', 'strip', 'lower', 'upper', 'replace', 'string', 'words'],
    explanation: 'split breaks a string into a list, join glues a list back together, strip trims spaces, lower and upper change case.',
    code: 'line = "  The quick fox  "\nwords = line.strip().lower().split()\nback = "-".join(words)    # "the-quick-fox"\n',
  },
  {
    id: 'tuples',
    title: 'Tuples and unpacking',
    topic: 'collections',
    level: 2,
    questions: ['remember'],
    keywords: ['tuple', 'unpack', 'unpacking', 'swap', 'pair', 'multiple'],
    explanation: 'A tuple is a fixed group of values. Unpacking assigns each one to its own name, which makes swapping a one-liner.',
    code: 'point = (3, 4)\nx, y = point\na, b = 1, 2\na, b = b, a      # swap\n',
  },
  {
    id: 'dicts',
    title: 'Dictionaries (hash maps)',
    topic: 'collections',
    level: 2,
    questions: ['remember', 'find'],
    keywords: ['dict', 'dictionary', 'map', 'hash', 'hashmap', 'key', 'value', 'count'],
    explanation: 'Key to value lookups in constant time. The workhorse of many LeetCode problems.',
    code: 'counts = {}\nfor ch in "banana":\n    counts[ch] = counts.get(ch, 0) + 1\n',
  },
  {
    id: 'dict-loops',
    title: 'Looping over a dict',
    topic: 'collections',
    level: 2,
    questions: ['repeat'],
    keywords: ['dict', 'items', 'keys', 'values', 'loop', 'iterate'],
    explanation: 'Looping over a dict gives its keys. .items() gives key and value together, .values() just the values.',
    code: 'ages = {"ana": 12, "ben": 9}\nfor name in ages:\n    print(name)\nfor name, age in ages.items():\n    print(name, age)\ntotal = sum(ages.values())\n',
  },
  {
    id: 'sets',
    title: 'Sets',
    topic: 'collections',
    level: 2,
    questions: ['remember', 'find'],
    keywords: ['set', 'unique', 'duplicate', 'duplicates', 'seen', 'add', 'distinct'],
    explanation: 'A set holds unique values with fast "is it in there?" checks. Great for spotting duplicates.',
    code: 'seen = set()\nfor n in [3, 1, 3, 2]:\n    if n in seen:\n        print("duplicate", n)\n    seen.add(n)\nunique = set([1, 1, 2])   # {1, 2}\n',
  },
  {
    id: 'membership',
    title: 'in (membership)',
    topic: 'collections',
    level: 2,
    questions: ['find', 'decide'],
    keywords: ['in', 'contains', 'membership', 'exists', 'has', 'check'],
    explanation: 'x in thing is True when x is there. Fast for sets and dict keys, slow for long lists.',
    code: 'vowels = "aeiou"\nis_vowel = "e" in vowels\nages = {"ana": 12}\nknown = "ana" in ages\nmissing = 5 not in [1, 2, 3]\n',
  },
  {
    id: 'truthiness',
    title: 'Truthiness',
    topic: 'basics',
    level: 2,
    questions: ['decide', 'broke'],
    keywords: ['truthy', 'falsy', 'empty', 'zero', 'none', 'if', 'bool'],
    explanation: '0, empty strings, empty lists, empty dicts and None all count as False in an if. Everything else counts as True.',
    code: 'stack = []\nif not stack:\n    print("empty")\nname = ""\nlabel = name or "anonymous"\n',
  },
  {
    id: 'nested-loops',
    title: 'Nested loops',
    topic: 'control',
    level: 2,
    questions: ['repeat'],
    keywords: ['nested', 'loop', 'inner', 'outer', 'pairs', 'grid', 'matrix'],
    explanation: 'A loop inside a loop runs the inner one fully for every pass of the outer one. Handy for pairs and grids, but slow on big inputs.',
    code: 'nums = [1, 2, 3]\nfor i in range(len(nums)):\n    for j in range(i + 1, len(nums)):\n        print(nums[i], nums[j])\n',
  },
  {
    id: 'early-return',
    title: 'Early return',
    topic: 'control',
    level: 2,
    questions: ['decide', 'organize'],
    keywords: ['return', 'early', 'exit', 'stop', 'found', 'guard'],
    explanation: 'return ends the function on the spot, even inside a loop. Return as soon as you have the answer.',
    code: 'def first_even(nums):\n    for n in nums:\n        if n % 2 == 0:\n            return n\n    return None\n\nfound = first_even([3, 7, 8, 10])\n',
  },
  {
    id: 'zip',
    title: 'zip',
    topic: 'helpers',
    level: 2,
    questions: ['repeat', 'transform'],
    keywords: ['zip', 'pair', 'together', 'parallel', 'combine', 'two', 'lists'],
    explanation: 'zip walks two (or more) lists side by side, giving one item from each per step.',
    code: 'names = ["ana", "ben"]\nscores = [90, 85]\nfor name, score in zip(names, scores):\n    print(name, score)\nby_name = dict(zip(names, scores))\n',
  },
  {
    id: 'min-max-sum',
    title: 'min, max, sum, len',
    topic: 'helpers',
    level: 2,
    questions: ['find', 'transform'],
    keywords: ['min', 'max', 'sum', 'len', 'smallest', 'largest', 'biggest', 'total', 'count'],
    explanation: 'Built-ins that go through a whole list for you. Each one is a hidden loop.',
    code: 'nums = [4, 8, 15, 16]\nsmallest = min(nums)\nlargest = max(nums)\ntotal = sum(nums)\naverage = total / len(nums)\n',
  },
  {
    id: 'sorting',
    title: 'sorted vs .sort()',
    topic: 'helpers',
    level: 2,
    questions: ['transform'],
    keywords: ['sort', 'sorted', 'order', 'key', 'reverse', 'descending'],
    explanation: 'sorted(a) returns a new sorted list; a.sort() sorts in place and returns None. key= chooses what to sort by.',
    code: 'nums = [3, 1, 2]\nnew = sorted(nums)\nnums.sort(reverse=True)\nwords = ["kiwi", "fig", "banana"]\nby_length = sorted(words, key=len)\n',
  },
  {
    id: 'list-comprehension',
    title: 'List comprehensions',
    topic: 'collections',
    level: 2,
    questions: ['transform'],
    keywords: ['comprehension', 'list', 'map', 'filter', 'transform', 'square', 'one', 'line'],
    explanation: 'Builds a new list from another in one line: [expression for item in list if condition].',
    code: 'nums = [1, 2, 3, 4]\nsquares = [n * n for n in nums]\nevens = [n for n in nums if n % 2 == 0]\n',
  },
  {
    id: 'dict-comprehension',
    title: 'Dict comprehensions',
    topic: 'collections',
    level: 2,
    questions: ['transform'],
    keywords: ['comprehension', 'dict', 'dictionary', 'build', 'map', 'index'],
    explanation: 'Like a list comprehension, but with key: value. Handy for "where is each value?" lookups.',
    code: 'nums = [10, 20, 30]\nindex_of = {n: i for i, n in enumerate(nums)}\nlengths = {w: len(w) for w in ["hi", "hello"]}\n',
  },
  {
    id: 'index-error',
    title: 'IndexError',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['indexerror', 'index', 'out', 'range', 'error', 'list'],
    explanation: '"list index out of range" means you asked for a position the list does not have. The last index is len(a) - 1.',
    code: 'a = [10, 20, 30]\n# a[3] would crash: indexes are 0, 1, 2\nlast = a[len(a) - 1]\nif 3 < len(a):\n    print(a[3])\n',
  },
  {
    id: 'key-error',
    title: 'KeyError',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['keyerror', 'key', 'missing', 'error', 'dict', 'get'],
    explanation: 'The key is not in the dict. Check with in first, or use .get(key, default).',
    code: 'ages = {"ana": 12}\n# ages["ben"] would crash\nben = ages.get("ben", 0)\nif "ben" in ages:\n    print(ages["ben"])\n',
  },
  {
    id: 'type-error',
    title: 'TypeError',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['typeerror', 'type', 'error', 'concatenate', 'str', 'int', 'unsupported'],
    explanation: 'An operation got the wrong kind of value, like adding a number to a string. Convert one side with str() or int().',
    code: 'age = 12\n# "age " + age would crash\nlabel = "age " + str(age)\nn = int("42") + 1\n',
  },
  {
    id: 'off-by-one',
    title: 'Off-by-one',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['off', 'one', 'boundary', 'range', 'last', 'missing', 'extra'],
    explanation: 'Starting or stopping one step too early or late. Check the first and last pass of the loop by hand.',
    code: 'nums = [1, 2, 3]\n# range(len(nums) - 1) would skip the 3\nfor i in range(len(nums)):\n    print(nums[i])\n',
  },
  {
    id: 'infinite-loop',
    title: 'Infinite loop',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['infinite', 'forever', 'stuck', 'hang', 'while', 'loop', 'never', 'ends'],
    explanation: 'A while loop whose condition never becomes False. Make sure every pass moves toward the end.',
    code: 'count = 3\nwhile count > 0:\n    print(count)\n    count -= 1    # without this line it never ends\n',
  },
  {
    id: 'missing-return',
    title: 'Got None back',
    topic: 'errors',
    level: 2,
    questions: ['broke'],
    keywords: ['none', 'return', 'missing', 'forgot', 'nothing', 'result'],
    explanation: 'A function with no return (or one that only prints) gives back None. Also watch for paths that skip the return.',
    code: 'def double(x):\n    result = x * 2\n    return result     # without this, double(4) is None\n\nanswer = double(4)\n',
  },

  // ---------- Level 3: problem-solving patterns ----------
  {
    id: 'constraints',
    title: 'Reading the constraints',
    topic: 'speed',
    level: 3,
    questions: ['solve'],
    keywords: ['constraints', 'limits', 'input', 'size', 'how', 'fast', 'leetcode', '10', 'n'],
    explanation:
      'The constraints say how big the input can get, and that tells you how fast your answer must be. A computer does roughly 10⁸ simple steps a second. Up to about 20 items, even O(2ⁿ) is fine; up to 10⁴, O(n²) is about the limit; at 10⁵ or more you need O(n log n) or O(n).',
    code: '# n up to 10**5: a loop inside a loop is 10**10 steps, far too slow\nn = 10**5\nslow = n * n\nfast = n\nprint(slow // fast, "times more work")\n',
  },
  {
    id: 'brute-force',
    title: 'Brute force first, then speed it up',
    topic: 'patterns',
    level: 3,
    questions: ['solve'],
    keywords: ['brute', 'force', 'simple', 'slow', 'first', 'optimize', 'faster', 'plan', 'approach'],
    explanation:
      'Start with the simplest answer that is right, even if slow (often trying every pair). Then ask where it repeats work, and what to remember so it does not: a dict of what you have seen, a running total, a sorted order.',
    code: 'nums, target = [2, 7, 11, 15], 9\n# brute force: every pair, O(n²)\nfor i in range(len(nums)):\n    for j in range(i + 1, len(nums)):\n        if nums[i] + nums[j] == target:\n            print(i, j)\n',
  },
  {
    id: 'big-o',
    title: 'Big-O in plain words',
    topic: 'speed',
    level: 3,
    questions: ['solve'],
    keywords: ['big', 'o', 'complexity', 'speed', 'fast', 'slow', 'time', 'efficient'],
    explanation: 'How the work grows as the input grows. O(n) is one pass over the list; O(n²) is a loop inside a loop; O(1) does not grow at all.',
    code: 'nums = [5, 3, 8]\n# O(n): look at each item once\ntotal = sum(nums)\n# O(n²): every pair\npairs = [(a, b) for a in nums for b in nums]\n',
  },
  {
    id: 'dict-vs-list-lookup',
    title: 'Why dict lookups are fast',
    topic: 'speed',
    level: 3,
    questions: ['find', 'solve'],
    keywords: ['lookup', 'fast', 'dict', 'set', 'list', 'search', 'hash', 'o1'],
    explanation: '"x in a_list" checks items one by one, O(n). "x in a_set" or a dict key jumps straight there, O(1).',
    code: 'nums = list(range(1000))\nslow = 999 in nums        # checks up to 1000 items\nfast_set = set(nums)\nfast = 999 in fast_set    # one jump\n',
  },
  {
    id: 'hash-map-lookup',
    title: 'Hash map lookup',
    topic: 'patterns',
    level: 3,
    questions: ['find', 'solve'],
    keywords: ['hash', 'map', 'lookup', 'seen', 'complement', 'pair', 'twosum', 'dict', 'pattern'],
    explanation: 'Remember what you have seen in a dict, then ask "have I already seen the partner I need?" in one step.',
    code: 'nums, target = [2, 7, 11, 15], 9\nseen = {}\nfor i, n in enumerate(nums):\n    need = target - n\n    if need in seen:\n        print(seen[need], i)\n    seen[n] = i\n',
  },
  {
    id: 'counting',
    title: 'Counting things',
    topic: 'patterns',
    level: 3,
    questions: ['remember', 'solve'],
    keywords: ['count', 'counting', 'frequency', 'tally', 'anagram', 'occurrences', 'pattern'],
    explanation: 'Keep a dict of value to count. Two things are anagrams when their counts match.',
    code: 'def counts(word):\n    c = {}\n    for ch in word:\n        c[ch] = c.get(ch, 0) + 1\n    return c\n\nsame = counts("listen") == counts("silent")\n',
  },
  {
    id: 'running-best',
    title: 'Running best (accumulator)',
    topic: 'patterns',
    level: 3,
    questions: ['remember', 'solve'],
    keywords: ['running', 'best', 'max', 'min', 'so', 'far', 'accumulator', 'track', 'pattern'],
    explanation: 'Keep one variable for the best answer so far and update it only when something beats it.',
    code: 'prices = [7, 1, 5, 3, 6, 4]\nlowest = prices[0]\nprofit = 0\nfor p in prices:\n    lowest = min(lowest, p)\n    profit = max(profit, p - lowest)\n',
  },
  {
    id: 'two-pointers',
    title: 'Two pointers',
    topic: 'patterns',
    level: 3,
    questions: ['solve'],
    keywords: ['two', 'pointers', 'left', 'right', 'reverse', 'leetcode', 'l', 'r', 'pattern'],
    explanation: 'Start one index at each end and walk them toward each other.',
    code: 'a = [1, 2, 3, 4, 5]\nl, r = 0, len(a) - 1\nwhile l < r:\n    a[l], a[r] = a[r], a[l]\n    l += 1\n    r -= 1\n',
  },
  {
    id: 'slow-fast',
    title: 'Slow and fast pointers',
    topic: 'patterns',
    level: 3,
    questions: ['solve'],
    keywords: ['slow', 'fast', 'pointers', 'write', 'read', 'in', 'place', 'zeroes', 'pattern'],
    explanation: 'Both pointers start at the front. fast reads every item; slow marks where the next kept item goes.',
    code: 'a = [0, 1, 0, 3, 12]\nslow = 0\nfor fast in range(len(a)):\n    if a[fast] != 0:\n        a[slow], a[fast] = a[fast], a[slow]\n        slow += 1\n',
  },
  {
    id: 'sliding-window',
    title: 'Sliding window',
    topic: 'patterns',
    level: 3,
    questions: ['solve'],
    keywords: ['sliding', 'window', 'substring', 'subarray', 'left', 'right', 'longest', 'pattern'],
    explanation: 'Grow a window with right, and shrink it from left when it breaks a rule. Each item enters and leaves once.',
    code: 's = "abcabcbb"\nlast = {}\nleft = 0\nbest = 0\nfor right, ch in enumerate(s):\n    if ch in last and last[ch] >= left:\n        left = last[ch] + 1\n    last[ch] = right\n    best = max(best, right - left + 1)\n',
  },
  {
    id: 'stack',
    title: 'Stack',
    topic: 'patterns',
    level: 3,
    questions: ['remember', 'solve'],
    keywords: ['stack', 'push', 'pop', 'last', 'parentheses', 'brackets', 'lifo', 'pattern'],
    explanation: 'A list where you only append and pop at the end: last in, first out. Perfect for matching brackets.',
    code: 'pairs = {")": "(", "]": "["}\nstack = []\nok = True\nfor ch in "([])":\n    if ch in pairs:\n        ok = ok and bool(stack) and stack.pop() == pairs[ch]\n    else:\n        stack.append(ch)\nok = ok and not stack\n',
  },
  {
    id: 'binary-search',
    title: 'Binary search',
    topic: 'patterns',
    level: 3,
    questions: ['find', 'solve'],
    keywords: ['binary', 'search', 'sorted', 'half', 'mid', 'lo', 'hi', 'log', 'pattern'],
    explanation: 'On a sorted list, look at the middle and throw away the half that cannot hold the answer. O(log n).',
    code: 'a = [1, 3, 5, 7, 9, 11]\ntarget = 7\nlo, hi = 0, len(a) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if a[mid] == target:\n        break\n    elif a[mid] < target:\n        lo = mid + 1\n    else:\n        hi = mid - 1\n',
  },
  {
    id: 'prefix-sum',
    title: 'Prefix sums',
    topic: 'patterns',
    level: 3,
    questions: ['solve'],
    keywords: ['prefix', 'sum', 'running', 'total', 'range', 'cumulative', 'pattern'],
    explanation: 'Store the running total at each position. Then the sum of any slice is one subtraction.',
    code: 'nums = [3, 1, 4, 1, 5]\nprefix = [0]\nfor n in nums:\n    prefix.append(prefix[-1] + n)\n# sum of nums[1:4]\npart = prefix[4] - prefix[1]\n',
  },
  {
    id: 'sort-first',
    title: 'Sort first',
    topic: 'patterns',
    level: 3,
    questions: ['solve'],
    keywords: ['sort', 'first', 'sorted', 'order', 'neighbors', 'group', 'pattern'],
    explanation: 'Sorting puts equal or close values next to each other, which often turns a hard problem into one pass.',
    code: 'nums = [4, 1, 3, 1, 2]\nnums.sort()\nhas_dup = any(nums[i] == nums[i + 1] for i in range(len(nums) - 1))\n',
  },
  {
    id: 'simple-sorts',
    title: 'Bubble, selection and insertion sort',
    topic: 'patterns',
    level: 3,
    questions: ['transform', 'solve'],
    keywords: ['sort', 'sorting', 'bubble', 'selection', 'insertion', 'swap', 'neighbors', 'in', 'place', 'algorithm', 'pattern'],
    explanation:
      'Three simple ways to sort a list yourself. Bubble sort swaps neighbors that are out of order, so big items bubble to the end. Selection sort finds the smallest of the rest and swaps it into place. Insertion sort slides each item left past the bigger ones. All three compare pairs again and again, so they are O(n²), but they sort in place with O(1) extra memory.',
    code: 'nums = [5, 2, 4, 1]\n# insertion sort: slide each item left past bigger ones\nfor i in range(1, len(nums)):\n    j = i\n    while j > 0 and nums[j - 1] > nums[j]:\n        nums[j - 1], nums[j] = nums[j], nums[j - 1]   # swap\n        j -= 1\n# nums is [1, 2, 4, 5]\n',
  },
  {
    id: 'intervals',
    title: 'Merging intervals',
    topic: 'patterns',
    level: 3,
    questions: ['solve', 'transform'],
    keywords: ['interval', 'intervals', 'merge', 'overlap', 'overlapping', 'start', 'end', 'meeting', 'range', 'pattern'],
    explanation:
      'Sort the [start, end] pairs by start. Then each one either overlaps the last interval you kept (its start is not past that end), so you stretch the kept one, or it begins a new one.',
    code: 'intervals = [[1, 3], [8, 10], [2, 6], [15, 18]]\nintervals.sort()\nmerged = []\nfor start, end in intervals:\n    if merged and start <= merged[-1][1]:\n        merged[-1][1] = max(merged[-1][1], end)\n    else:\n        merged.append([start, end])\n',
  },
  {
    id: 'graph-adjacency',
    title: 'Graphs as adjacency lists',
    topic: 'collections',
    level: 3,
    questions: ['remember', 'organize'],
    keywords: ['graph', 'adjacency', 'list', 'edges', 'edge', 'neighbors', 'node', 'nodes', 'connected', 'visit'],
    explanation:
      'A graph often arrives as a list of edges. Turn it into an adjacency list, a dict from each node to the list of its neighbors, so "who is next to this node?" is one lookup. Then walk it with a stack and a seen set, so no node is visited twice.',
    code: 'n = 4\nedges = [[0, 1], [0, 2], [1, 3], [2, 3]]\ngraph = {i: [] for i in range(n)}\nfor a, b in edges:\n    graph[a].append(b)\n    graph[b].append(a)    # leave out for one-way edges\n\nseen = {0}\nstack = [0]\nwhile stack:\n    node = stack.pop()\n    for nxt in graph[node]:\n        if nxt not in seen:\n            seen.add(nxt)\n            stack.append(nxt)\n',
  },
  {
    id: 'aliasing',
    title: 'Two names, one list',
    topic: 'errors',
    level: 3,
    questions: ['broke'],
    keywords: ['alias', 'aliasing', 'copy', 'reference', 'same', 'list', 'changed'],
    explanation: 'b = a does not copy a list; both names point at the same one. Use a.copy() or a[:] for a real copy.',
    code: 'a = [1, 2]\nb = a\nb.append(3)     # a is [1, 2, 3] too\nc = a.copy()\nc.append(4)     # a is unchanged\n',
  },
  {
    id: 'mutate-while-looping',
    title: 'Changing a list while looping over it',
    topic: 'errors',
    level: 3,
    questions: ['broke'],
    keywords: ['remove', 'delete', 'loop', 'skip', 'modify', 'mutate', 'while', 'iterating'],
    explanation: 'Removing items from the list you are looping over makes the loop skip items. Build a new list instead.',
    code: 'nums = [1, 2, 2, 3]\n# for n in nums: nums.remove(n) skips items\nkept = [n for n in nums if n != 2]\n',
  },

  // ---------- Level 4: going further ----------
  {
    id: 'recursion',
    title: 'Recursion',
    topic: 'functions',
    level: 4,
    questions: ['repeat', 'solve'],
    keywords: ['recursion', 'recursive', 'base', 'case', 'calls', 'itself', 'factorial'],
    explanation: 'A function that calls itself on a smaller input. It needs a base case that stops the calls.',
    code: 'def factorial(n):\n    if n <= 1:         # base case\n        return 1\n    return n * factorial(n - 1)\n\nanswer = factorial(4)\n',
  },
  {
    id: 'memoization',
    title: 'Memoization and DP',
    topic: 'patterns',
    level: 4,
    questions: ['remember', 'solve'],
    keywords: ['memo', 'memoization', 'dp', 'dynamic', 'programming', 'cache', 'fibonacci', 'stairs'],
    explanation: 'Save answers to smaller problems so you never solve the same one twice, either in a dict or by filling a list.',
    code: 'n = 6\nways = [1, 1]\nfor i in range(2, n + 1):\n    ways.append(ways[i - 1] + ways[i - 2])\nanswer = ways[n]\n',
  },
  {
    id: 'default-params',
    title: 'Default and keyword arguments',
    topic: 'functions',
    level: 4,
    questions: ['organize'],
    keywords: ['default', 'parameter', 'argument', 'keyword', 'optional', 'named'],
    explanation: 'A parameter can have a default value, and callers can pass arguments by name.',
    code: 'def greet(name, greeting="hi"):\n    return f"{greeting} {name}"\n\na = greet("ana")\nb = greet("ben", greeting="hey")\n',
  },
  {
    id: 'scope',
    title: 'Scope',
    topic: 'functions',
    level: 4,
    questions: ['organize', 'broke'],
    keywords: ['scope', 'local', 'global', 'inside', 'outside', 'variable', 'function'],
    explanation: 'Variables made inside a function exist only inside it. Pass values in as arguments and return them out.',
    code: 'def make():\n    inside = 5\n    return inside\n\nvalue = make()\n# print(inside) here would be a NameError\n',
  },
  {
    id: 'lambda',
    title: 'lambda',
    topic: 'functions',
    level: 4,
    questions: ['transform'],
    keywords: ['lambda', 'anonymous', 'key', 'sort', 'function', 'inline'],
    explanation: 'A tiny one-expression function with no name. Mostly used as key= when sorting.',
    code: 'people = [("ana", 12), ("ben", 9)]\nby_age = sorted(people, key=lambda p: p[1])\n',
  },
  {
    id: 'closures',
    title: 'Closures and nonlocal',
    topic: 'functions',
    level: 4,
    questions: ['remember', 'organize'],
    keywords: ['closure', 'closures', 'nonlocal', 'remember', 'inner', 'nested', 'function', 'outer', 'counter'],
    explanation:
      'A function made inside another function keeps the variables around it, even after the outer one has finished. To change (not just read) one of them, say nonlocal name first.',
    code: 'def make_counter():\n    count = 0\n    def increment():\n        nonlocal count\n        count += 1\n        return count\n    return increment\n\ncounter = make_counter()\ncounter()\ntwo = counter()\n',
  },
  {
    id: 'decorators',
    title: 'Decorators',
    topic: 'functions',
    level: 4,
    questions: ['organize'],
    keywords: ['decorator', 'decorators', '@', 'wrap', 'wrapper', 'wraps', 'functools', 'cache', 'timer'],
    explanation:
      'A decorator takes a function and returns a new one that wraps it. @shout above def greet means greet = shout(greet). functools.wraps keeps the old name and docstring on the wrapper.',
    code: 'from functools import wraps\n\ndef shout(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs).upper()\n    return wrapper\n\n@shout\ndef greet(name):\n    return "hi " + name\n\nloud = greet("ada")\n',
  },
  {
    id: 'args-kwargs',
    title: '*args and **kwargs',
    topic: 'functions',
    level: 4,
    questions: ['organize'],
    keywords: ['args', 'kwargs', 'star', '*', '**', 'unpack', 'variadic', 'any', 'number', 'arguments'],
    explanation:
      '*args collects extra positional arguments into a tuple and **kwargs collects extra named ones into a dict. In a call, * and ** do the opposite: they spread a list or dict out into arguments.',
    code: 'def show(first, *args, **kwargs):\n    return first, args, kwargs\n\na = show(1, 2, 3, x=4)   # (1, (2, 3), {"x": 4})\nnums = [5, 6]\nb = show(*nums)\n',
  },
  {
    id: 'mutable-default',
    title: 'The mutable default argument trap',
    topic: 'errors',
    level: 4,
    questions: ['broke'],
    keywords: ['default', 'mutable', 'list', 'argument', 'parameter', 'shared', 'none', 'trap', 'gotcha'],
    explanation:
      'A default value is made once, when def runs, not on every call. So def add(x, items=[]) shares one list between calls. Use items=None and make a new list inside.',
    code: 'def add(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items\n\na = add(1)\nb = add(2)   # [2], not [1, 2]\n',
  },
  {
    id: 'is-vs-equals',
    title: 'is vs ==',
    topic: 'errors',
    level: 4,
    questions: ['broke', 'decide'],
    keywords: ['is', '==', 'equal', 'same', 'identity', 'object', 'none', 'id'],
    explanation:
      '== asks "do these look the same?" and is asks "are these the very same object?". Two lists with the same items are == but not is. Use is only for None: if x is None.',
    code: 'a = [1, 2]\nb = [1, 2]\nc = a\nsame_items = a == b    # True\nsame_list = a is b     # False\nalias = a is c         # True\n',
  },
  {
    id: 'copy-deepcopy',
    title: 'Shallow and deep copies',
    topic: 'collections',
    level: 4,
    questions: ['remember', 'broke'],
    keywords: ['copy', 'deepcopy', 'shallow', 'deep', 'clone', 'nested', 'list', 'dict'],
    explanation:
      'a.copy(), a[:] and list(a) make a new outer list, but the items inside are shared (a shallow copy). copy.deepcopy copies everything inside too, all the way down.',
    code: 'import copy\ngrid = [[1, 2], [3, 4]]\nshallow = grid.copy()\ndeep = copy.deepcopy(grid)\nshallow[0].append(9)   # grid[0] changes too\ndeep[1].append(7)      # grid is untouched\n',
  },
  {
    id: 'generators',
    title: 'Generators and yield',
    topic: 'functions',
    level: 4,
    questions: ['repeat'],
    keywords: ['generator', 'generators', 'yield', 'lazy', 'next', 'iterator', 'yield from', 'stream'],
    explanation:
      'A function with yield returns a generator. Nothing runs until you ask for a value; then it runs up to the next yield, hands that value out and pauses. Good for long or endless sequences, since it keeps only one item at a time.',
    code: 'def count_up(n):\n    i = 1\n    while i <= n:\n        yield i\n        i += 1\n\ngen = count_up(3)\nfirst = next(gen)\nrest = list(gen)   # [2, 3]\n',
  },
  {
    id: 'iterators',
    title: 'Iterators: iter and next',
    topic: 'functions',
    level: 4,
    questions: ['repeat'],
    keywords: ['iterator', 'iterable', 'iter', 'next', 'stopiteration', '__iter__', '__next__', 'for', 'protocol'],
    explanation:
      'A for loop calls iter(thing) once, then next(...) until it raises StopIteration. A class can join in by defining __iter__ (return an iterator) and __next__ (return the next item, or raise StopIteration).',
    code: 'it = iter([10, 20])\na = next(it)\nb = next(it)\nend = next(it, "done")   # a default instead of StopIteration\n',
  },
  {
    id: 'itertools',
    title: 'itertools',
    topic: 'helpers',
    level: 4,
    questions: ['transform', 'repeat'],
    keywords: ['itertools', 'combinations', 'permutations', 'product', 'chain', 'accumulate', 'groupby', 'islice', 'count'],
    explanation:
      'Ready-made loops: combinations and permutations pick items, product is nested loops, chain joins lists end to end, accumulate gives running totals, and groupby groups runs of equal neighbours. Each returns an iterator, so wrap it in list() to see it.',
    code: 'from itertools import accumulate, chain, combinations\npairs = list(combinations("abc", 2))\ntotals = list(accumulate([1, 2, 3]))   # [1, 3, 6]\njoined = list(chain([1], [2, 3]))\n',
  },
  {
    id: 'counter',
    title: 'collections.Counter',
    topic: 'helpers',
    level: 4,
    questions: ['remember'],
    keywords: ['counter', 'count', 'collections', 'frequency', 'most', 'common'],
    explanation: 'A dict made for counting. Counter("banana") counts every letter for you.',
    code: 'from collections import Counter\nc = Counter("banana")\ntop = c.most_common(1)   # [("a", 3)]\n',
  },
  {
    id: 'defaultdict',
    title: 'collections.defaultdict',
    topic: 'helpers',
    level: 4,
    questions: ['remember'],
    keywords: ['defaultdict', 'default', 'dict', 'group', 'collections', 'missing'],
    explanation: 'A dict that creates a starting value for missing keys, so grouping needs no "if key not in" check.',
    code: 'from collections import defaultdict\ngroups = defaultdict(list)\nfor w in ["eat", "tea", "tan"]:\n    groups["".join(sorted(w))].append(w)\n',
  },
  {
    id: 'deque',
    title: 'collections.deque',
    topic: 'helpers',
    level: 4,
    questions: ['remember', 'solve'],
    keywords: ['deque', 'queue', 'popleft', 'bfs', 'collections', 'front'],
    explanation: 'A list that is fast at both ends. Use it as a queue: append at the back, popleft from the front.',
    code: 'from collections import deque\nq = deque([1, 2])\nq.append(3)\nfirst = q.popleft()   # 1\n',
  },
  {
    id: 'heapq',
    title: 'heapq',
    topic: 'helpers',
    level: 4,
    questions: ['find'],
    keywords: ['heap', 'heapq', 'priority', 'queue', 'smallest', 'kth', 'top'],
    explanation: 'Keeps the smallest item ready to pop in O(log n). Good for "k smallest" or "always take the cheapest next".',
    code: 'import heapq\nh = [5, 1, 8, 3]\nheapq.heapify(h)\nsmallest = heapq.heappop(h)\ntwo_largest = heapq.nlargest(2, [5, 1, 8, 3])\n',
  },
  {
    id: "class-syntax",
    title: "Class syntax at a glance",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['class', 'syntax', 'template', 'skeleton', 'shape', 'write', 'define', 'blueprint', 'how'],
    explanation:
      "The whole shape of a class in one place. class Name: starts it. def __init__(self, ...) runs when you make an object and saves its data on self. Every other def inside is a method, and every method takes self first. Make an object by calling the class like a function, Name(...), with no new.",
    code: "class Dog:                          # class Name: (capital letter by habit)\n    species = \"dog\"                 # class data: shared by every Dog\n\n    def __init__(self, name, age=1):    # runs on Dog(\"Rex\"); self is the new dog\n        self.name = name            # object data: each dog has its own\n        self.age = age\n\n    def birthday(self):             # a method: always takes self first\n        self.age += 1               # change this dog's data\n        return self.age             # and hand something back\n\n    def describe(self):\n        return f\"{self.name} is {self.age}\"   # read data through self\n\n\nrex = Dog(\"Rex\")                    # make an object (an instance)\nrex.birthday()                      # call a method: Python passes rex as self\ntext = rex.describe()               # \"Rex is 2\"\n",
  },
  {
    id: "instances",
    title: "Objects (instances)",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['object', 'instance', 'make', 'create', 'new', 'dot', 'attribute', 'separate', 'each'],
    explanation:
      "An object, also called an instance, is one thing made from a class: Dog is the blueprint, rex and fido are two dogs. Each object keeps its own data, so changing one leaves the other alone. Use a dot to reach an object's data (rex.name) or call its methods (rex.speak()).",
    code: "class Dog:\n    def __init__(self, name):\n        self.name = name\n        self.tricks = []\n\n\nrex = Dog(\"Rex\")                    # one object\nfido = Dog(\"Fido\")                  # another, with its own data\nrex.tricks.append(\"sit\")            # change rex only\nprint(rex.tricks, fido.tricks)      # ['sit'] []\nprint(rex is fido)                  # False: two different objects\nsame = rex                          # a second name for the SAME object, not a copy\nsame.name = \"Rexy\"                  # rex.name is now \"Rexy\" too\n",
  },
  {
    id: "attributes",
    title: "Attributes: an object's data",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['attribute', 'field', 'property', 'data', 'self', 'dot', 'state', 'value', 'getattr'],
    explanation:
      "An attribute is a value stored on an object, like rex.name. Set them in __init__ with self.name = ... so every object starts with the same set. Read or change one with a dot. Asking for one that was never set raises an AttributeError.",
    code: "class Car:\n    def __init__(self, plate):\n        self.plate = plate          # set every attribute in __init__\n        self.miles = 0\n\n\ncar = Car(\"AB-123\")\ncar.miles += 10                     # change one\nprint(car.plate, car.miles)         # read them: AB-123 10\nprint(vars(car))                    # all of them: {'plate': 'AB-123', 'miles': 10}\n# car.colour                        # AttributeError: it was never set\n",
  },
  {
    id: "methods",
    title: "Methods and self",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['method', 'self', 'def', 'call', 'dot', 'behavior', 'function', 'inside', 'class'],
    explanation:
      "A method is a function written inside a class. Its first parameter, self, is the object you called it on: rex.speak() runs speak with self = rex. Methods read and change the object through self, and can call each other with self.other_method().",
    code: "class Light:\n    def __init__(self):\n        self.on = False\n\n    def toggle(self):               # self is the light you called it on\n        self.on = not self.on\n        return self.status()        # one method calling another\n\n    def status(self):\n        return \"on\" if self.on else \"off\"\n\n\nhall = Light()\nhall.toggle()                       # \"on\": Python runs Light.toggle(hall)\n",
  },
  {
    id: "functions-vs-methods",
    title: "Functions vs methods",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['function', 'method', 'difference', 'def', 'self', 'standalone', 'inside', 'vs'],
    explanation:
      "Both are written with def. A function stands on its own and works only with what you pass it: area(3, 4). A method lives inside a class and also gets the object it was called on, as self: rect.area(). Use a method when the work is about one object's own data.",
    code: "def area(width, height):            # a function: everything comes in as arguments\n    return width * height\n\n\nclass Rect:\n    def __init__(self, width, height):\n        self.width = width\n        self.height = height\n\n    def area(self):                 # a method: the data is already on self\n        return self.width * self.height\n\n\na = area(3, 4)                      # call a function by its name\nb = Rect(3, 4).area()               # call a method on an object, with a dot\n",
  },
  {
    id: 'classes',
    title: 'Classes',
    topic: 'objects',
    level: 4,
    questions: ['organize', 'remember'],
    keywords: ['class', 'object', 'init', 'self', 'node', 'linked', 'tree', 'attribute'],
    explanation: 'A class is a blueprint for your own kind of value. __init__ sets it up and self is the object itself.',
    code: 'class Node:\n    def __init__(self, val, next=None):\n        self.val = val\n        self.next = next\n\nhead = Node(1, Node(2))\nsecond = head.next.val\n',
  },
  {
    id: 'linked-list',
    title: 'Linked lists',
    topic: 'collections',
    level: 4,
    questions: ['remember', 'repeat'],
    keywords: ['linked', 'list', 'node', 'listnode', 'next', 'head', 'cur', 'walk', 'chain'],
    explanation:
      'A linked list is a chain of nodes. Each node holds a val and a next that points to the following node, or None at the end. Walk it with cur = cur.next; LeetCode calls the node ListNode.',
    code: 'class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\nhead = ListNode(1, ListNode(2, ListNode(3)))\nvalues = []\ncur = head\nwhile cur:\n    values.append(cur.val)\n    cur = cur.next\n',
  },
  {
    id: 'dummy-node',
    title: 'Dummy node',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'broke'],
    keywords: ['dummy', 'sentinel', 'fake', 'head', 'linked', 'list', 'remove', 'insert', 'node', 'pattern'],
    explanation:
      'Put a fake node in front of the list. Now the real head has a node before it like every other node, so changing the front needs no special case. At the end, the answer is dummy.next.',
    code: 'class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\n# remove every 1 from 1 -> 1 -> 2 -> 3\nhead = ListNode(1, ListNode(1, ListNode(2, ListNode(3))))\ndummy = ListNode(0, head)\ncur = dummy\nwhile cur.next:\n    if cur.next.val == 1:\n        cur.next = cur.next.next    # skip it\n    else:\n        cur = cur.next\nhead = dummy.next\n',
  },
  {
    id: 'tree-recursion',
    title: 'Trees and recursion',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'repeat'],
    keywords: ['tree', 'binary', 'treenode', 'left', 'right', 'root', 'depth', 'height', 'recursion', 'children'],
    explanation:
      'A binary tree node has a val and a left and right child, each another node or None. Solve a tree problem by asking each child for its answer and combining them: the depth is 1 + the deeper child. The base case is the empty tree, None.',
    code: 'class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\ndef depth(node):\n    if node is None:    # empty tree\n        return 0\n    return 1 + max(depth(node.left), depth(node.right))\n\nroot = TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3))\nanswer = depth(root)    # 3\n',
  },
  {
    id: 'bst',
    title: 'Binary search trees',
    topic: 'patterns',
    level: 4,
    questions: ['find', 'solve'],
    keywords: ['bst', 'binary', 'search', 'tree', 'smaller', 'bigger', 'left', 'right', 'sorted', 'insert'],
    explanation:
      'In a binary search tree, everything to the left of a node is smaller and everything to the right is bigger. So you only ever go one way, like binary search, instead of visiting every node.',
    code: 'class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\nroot = TreeNode(5, TreeNode(3, TreeNode(2), TreeNode(4)), TreeNode(8))\ntarget = 4\nnode = root\nfound = False\nwhile node:\n    if target == node.val:\n        found = True\n        break\n    elif target < node.val:\n        node = node.left\n    else:\n        node = node.right\n',
  },
  {
    id: 'bfs',
    title: 'Breadth-first search (BFS)',
    topic: 'patterns',
    level: 4,
    questions: ['find', 'solve'],
    keywords: ['bfs', 'breadth', 'first', 'search', 'queue', 'level', 'order', 'shortest', 'path', 'deque', 'popleft'],
    explanation:
      'BFS visits everything one step away, then two steps away, and so on. Keep a deque: popleft the next node and append its neighbors at the back. It finds shortest paths counted in steps, and goes through a tree level by level.',
    code: 'from collections import deque\n\nclass TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\nroot = TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3))\nlevels = []\nq = deque([root])\nwhile q:\n    level = []\n    for _ in range(len(q)):\n        node = q.popleft()\n        level.append(node.val)\n        if node.left:\n            q.append(node.left)\n        if node.right:\n            q.append(node.right)\n    levels.append(level)\n',
  },
  {
    id: 'grid-dfs',
    title: 'Exploring a grid (flood fill)',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'repeat'],
    keywords: ['grid', 'matrix', 'dfs', 'depth', 'flood', 'fill', 'island', 'islands', 'neighbors', 'visited', 'rows', 'cols'],
    explanation:
      'A grid is a list of rows, and grid[r][c] is one cell. From a cell, try its four neighbors (up, down, left, right), skip any that are off the edge or already visited, and mark each cell as you visit it. That fills one connected area, like one island.',
    code: 'grid = [\n    ["1", "1", "0"],\n    ["0", "1", "0"],\n    ["0", "0", "1"],\n]\nrows, cols = len(grid), len(grid[0])\n\ndef fill(r, c):\n    if r < 0 or r >= rows or c < 0 or c >= cols or grid[r][c] != "1":\n        return\n    grid[r][c] = "#"    # mark visited\n    fill(r + 1, c)\n    fill(r - 1, c)\n    fill(r, c + 1)\n    fill(r, c - 1)\n\nislands = 0\nfor r in range(rows):\n    for c in range(cols):\n        if grid[r][c] == "1":\n            islands += 1\n            fill(r, c)\n',
  },
  {
    id: 'topological-sort',
    title: 'Topological sort (tasks with prerequisites)',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'organize'],
    keywords: ['topological', 'sort', 'order', 'prerequisites', 'prerequisite', 'dependencies', 'indegree', 'kahn', 'cycle', 'courses'],
    explanation:
      'Count how many prerequisites each task still waits on (its in-degree). Repeatedly take a task that waits on nothing and cross it off for the tasks that follow it; this is Kahn\'s algorithm. If tasks are left over, they wait on each other in a cycle.',
    code: 'from collections import deque\n\nn = 4\nprereqs = [[1, 0], [2, 0], [3, 1], [3, 2]]    # [task, needs first]\ngraph = {i: [] for i in range(n)}\nwaiting = [0] * n\nfor task, first in prereqs:\n    graph[first].append(task)\n    waiting[task] += 1\n\nq = deque([i for i in range(n) if waiting[i] == 0])\norder = []\nwhile q:\n    task = q.popleft()\n    order.append(task)\n    for nxt in graph[task]:\n        waiting[nxt] -= 1\n        if waiting[nxt] == 0:\n            q.append(nxt)\nhas_cycle = len(order) < n\n',
  },
  {
    id: 'backtracking',
    title: 'Backtracking',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'repeat'],
    keywords: ['backtracking', 'backtrack', 'subsets', 'permutations', 'combinations', 'choose', 'undo', 'all', 'recursion'],
    explanation:
      'Build an answer one choice at a time: make a choice, recurse to make the rest, then undo it and try the next option. For subsets, each number is either in or out. Save a copy when an answer is complete, because the list keeps changing.',
    code: 'nums = [1, 2, 3]\nsubsets = []\nchosen = []\n\ndef build(i):\n    if i == len(nums):\n        subsets.append(chosen.copy())\n        return\n    chosen.append(nums[i])    # choose it\n    build(i + 1)\n    chosen.pop()              # undo\n    build(i + 1)              # leave it out\n\nbuild(0)\n',
  },
  {
    id: 'heap',
    title: 'Heaps (priority queues)',
    topic: 'collections',
    level: 4,
    questions: ['find', 'remember'],
    keywords: ['heap', 'heapq', 'priority', 'queue', 'smallest', 'largest', 'max', 'min', 'kth', 'top'],
    explanation:
      'A heap always hands back its smallest item fast: push and pop are O(log n), and h[0] peeks without removing. Python\'s heapq works on a plain list. For a max heap, push -n and negate what comes out.',
    code: 'import heapq\n\nh = []\nfor n in [5, 1, 8, 3]:\n    heapq.heappush(h, n)\nsmallest = heapq.heappop(h)    # 1\nnext_up = h[0]                 # 3, still in the heap\n\nbig = []\nfor n in [5, 1, 8, 3]:\n    heapq.heappush(big, -n)    # negate for a max heap\nlargest = -heapq.heappop(big)  # 8\n',
  },
  {
    id: 'monotonic-stack',
    title: 'Monotonic stack',
    topic: 'patterns',
    level: 4,
    questions: ['find', 'solve'],
    keywords: ['monotonic', 'stack', 'next', 'greater', 'smaller', 'warmer', 'temperatures', 'increasing', 'decreasing'],
    explanation:
      'Keep a stack of positions still waiting for an answer, with values in decreasing order. Each new item pops every smaller one, because it is their next greater item. Every position is pushed and popped once, so it is O(n).',
    code: 'temps = [73, 74, 75, 71, 69, 72, 76]\nwait = [0] * len(temps)\nstack = []    # positions still waiting for a warmer day\nfor i, t in enumerate(temps):\n    while stack and temps[stack[-1]] < t:\n        j = stack.pop()\n        wait[j] = i - j\n    stack.append(i)\n',
  },
  {
    id: 'dp-1d',
    title: 'Dynamic programming in one row',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'remember'],
    keywords: ['dp', 'dynamic', 'programming', 'house', 'robber', 'bottom', 'up', 'table', 'previous', 'stairs'],
    explanation:
      'Write the answer for position i using answers for smaller positions, then fill them in from the start. In house robber, best[i] either skips this house (best[i - 1]) or robs it (best[i - 2] + houses[i]). When only the last two answers matter, two variables are enough.',
    code: 'houses = [2, 7, 9, 3, 1]\nbest = [0] * len(houses)\nbest[0] = houses[0]\nbest[1] = max(houses[0], houses[1])\nfor i in range(2, len(houses)):\n    best[i] = max(best[i - 1], best[i - 2] + houses[i])\nanswer = best[-1]    # 12\n\n# only the last two are ever needed\nprev, cur = 0, 0\nfor h in houses:\n    prev, cur = cur, max(cur, prev + h)\n',
  },
  {
    id: 'dp-table',
    title: 'Dynamic programming in a table',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'remember'],
    keywords: ['dp', 'dynamic', 'programming', 'table', 'grid', '2d', 'lcs', 'subsequence', 'paths', 'diagonal'],
    explanation:
      'When the answer depends on two things, like two strings, keep a table. Each cell comes from cells already filled: the one above, to the left, or on the diagonal. Here dp[i][j] is the longest common subsequence of the first i letters of a and the first j of b.',
    code: 'a, b = "abcde", "ace"\ndp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]\nfor i in range(1, len(a) + 1):\n    for j in range(1, len(b) + 1):\n        if a[i - 1] == b[j - 1]:\n            dp[i][j] = dp[i - 1][j - 1] + 1              # diagonal\n        else:\n            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])   # above or left\nanswer = dp[len(a)][len(b)]    # 3\n',
  },
  {
    id: 'divide-and-conquer',
    title: 'Divide and conquer: merge sort and quicksort',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'transform'],
    keywords: ['divide', 'conquer', 'merge', 'sort', 'quicksort', 'quick', 'pivot', 'split', 'halves', 'recursion', 'log', 'pattern'],
    explanation:
      'Split the problem into smaller pieces, solve each piece the same way (recursion), then combine the answers. Merge sort cuts a list in half, sorts both halves, and merges them with two pointers. Halving takes log n levels, and each level touches all n items, so it is O(n log n). Quicksort splits around a pivot instead: smaller items to the left, bigger ones to the right.',
    code: 'def merge_sort(a):\n    if len(a) <= 1:\n        return a                     # already sorted\n    mid = len(a) // 2\n    left = merge_sort(a[:mid])       # divide\n    right = merge_sort(a[mid:])\n    out, i, j = [], 0, 0             # combine: merge two sorted lists\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            out.append(left[i])\n            i += 1\n        else:\n            out.append(right[j])\n            j += 1\n    return out + left[i:] + right[j:]\n\nresult = merge_sort([5, 2, 4, 1, 3])\n',
  },
  {
    id: 'binary-search-boundary',
    title: 'Binary search for a boundary',
    topic: 'patterns',
    level: 4,
    questions: ['find', 'solve'],
    keywords: ['binary', 'search', 'boundary', 'first', 'last', 'lower', 'bound', 'insert', 'answer', 'smallest', 'minimum', 'rotated', 'pattern'],
    explanation:
      'Binary search can find where something changes, not just an exact match: the first index where nums[i] >= target, the lowest point of a rotated list, or the smallest speed that is fast enough ("binary search on the answer"). Keep lo and hi so the boundary is always between them, and stop when they meet.',
    code: 'nums = [1, 3, 3, 3, 8]\ntarget = 3\n# the first index where nums[i] >= target\nlo, hi = 0, len(nums)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if nums[mid] < target:\n        lo = mid + 1    # the boundary is to the right of mid\n    else:\n        hi = mid        # mid might be it, so keep it\nfirst = lo    # 1\n',
  },
  {
    id: 'subset-sum',
    title: 'Subset sums (0/1 knapsack)',
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'remember'],
    keywords: ['subset', 'sum', 'knapsack', 'partition', 'reachable', 'target', 'pick', 'dp', 'dynamic', 'programming', 'pattern'],
    explanation:
      'Can some of the items add up to a target, using each one at most once? Keep track of which sums you can reach. Each new item can be added to every sum already reachable. A list of True and False for the sums 0 to target, walked from the top down so an item is not used twice, makes it O(n · target) instead of trying all 2ⁿ picks.',
    code: 'nums = [1, 5, 11, 5]\ntarget = 11\ncan = [False] * (target + 1)\ncan[0] = True                      # picking nothing adds up to 0\nfor n in nums:\n    for s in range(target, n - 1, -1):   # top down: each item once\n        if can[s - n]:\n            can[s] = True\nanswer = can[target]    # True: 11, or 1 + 5 + 5\n',
  },
  {
    id: "constructor",
    title: "__init__ and self",
    topic: 'objects',
    level: 4,
    questions: ['organize', 'remember'],
    keywords: ['init', '__init__', 'self', 'constructor', 'attribute', 'object', 'instance', 'setup'],
    explanation:
      "Calling a class, like Dog(\"Rex\"), makes a new object and runs __init__ on it. Its first parameter, self, is that new object: self.name = name saves data on it. Every method takes self first, so it can read and change the object it was called on.",
    code: "class Dog:\n    def __init__(self, name):\n        self.name = name          # saved on this dog\n\n    def speak(self):\n        return f\"{self.name} says woof\"\n\nrex = Dog(\"Rex\")\nline = rex.speak()   # \"Rex says woof\"\n",
  },
  {
    id: "instance-vs-class",
    title: "Instance vs class attributes",
    topic: 'objects',
    level: 4,
    questions: ['remember', 'broke'],
    keywords: ['class', 'attribute', 'instance', 'shared', 'static', 'manifest', 'self', 'gotcha', 'counter'],
    explanation:
      "self.x = ... in __init__ gives each object its own x. A name set in the class body belongs to the class and is shared by every object. That is right for a count of objects made, and a classic bug for a list: class Ship: manifest = [] gives every ship the same manifest. self.x reads the object first, then the class, but self.x = ... always writes on the object.",
    code: "class Ship:\n    built = 0                 # one number for the whole class\n\n    def __init__(self, name):\n        self.name = name\n        self.manifest = []    # a new list for each ship\n        Ship.built += 1\n\na = Ship(\"Atlas\")\nb = Ship(\"Borealis\")\na.manifest.append(\"C1\")   # b.manifest is still []\n",
  },
  {
    id: "composition",
    title: "Composition (\"has a\")",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['composition', 'has', 'contains', 'holds', 'object', 'inside', 'design', 'part'],
    explanation:
      "Building an object out of other objects: a Truck has a list of Containers, a Port has a Yard and a Crane. The outer object holds the inner ones in its fields and asks them to do their part. Use it when one thing \"has a\" another; it is usually a better first choice than inheritance.",
    code: "class Container:\n    def __init__(self, code, weight):\n        self.code = code\n        self.weight = weight\n\nclass Truck:\n    def __init__(self):\n        self.containers = []          # a truck has containers\n\n    def total_weight(self):\n        return sum(c.weight for c in self.containers)\n\nt = Truck()\nt.containers.append(Container(\"C1\", 10))\n",
  },
  {
    id: "inheritance",
    title: "Inheritance and polymorphism (\"is a\")",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['inheritance', 'subclass', 'super', 'parent', 'child', 'polymorphism', 'override', 'is', 'extends'],
    explanation:
      "class Circle(Shape) makes Circle a kind of Shape: it gets Shape's methods and can replace (override) some of them. super().__init__(...) runs the parent's setup. Calling the same method on different kinds of shape and getting each one's own version is polymorphism.",
    code: "class Shape:\n    def describe(self):\n        return f\"area {self.area()}\"\n\nclass Square(Shape):\n    def __init__(self, side):\n        self.side = side\n\n    def area(self):\n        return self.side ** 2\n\nline = Square(3).describe()   # \"area 9\"\n",
  },
  {
    id: "encapsulation",
    title: "Encapsulation",
    topic: 'objects',
    level: 4,
    questions: ['organize', 'decide'],
    keywords: ['encapsulation', 'private', 'hide', 'rules', 'underscore', 'method', 'state', 'invariant'],
    explanation:
      "Keep an object's data and the rules about it together, and change the data only through its methods. Then every change is checked in one place. A leading underscore (self._balance, def _helper) tells other code \"this is internal, don't touch it\".",
    code: "class Account:\n    def __init__(self):\n        self._balance = 0\n\n    def deposit(self, amount):\n        if amount <= 0:\n            raise ValueError(\"must be more than 0\")\n        self._balance += amount\n\n    def balance(self):\n        return self._balance\n",
  },
  {
    id: 'dunder-methods',
    title: 'Dunder methods',
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['dunder', 'magic', '__repr__', '__eq__', '__add__', '__len__', '__lt__', 'operator', 'overload', 'special'],
    explanation:
      'Methods named with double underscores ("dunder") let your class work with Python\'s own syntax: __repr__ for how it prints, __eq__ for ==, __add__ for +, __len__ for len(), __lt__ for < and sorting.',
    code: 'class Money:\n    def __init__(self, cents):\n        self.cents = cents\n    def __add__(self, other):\n        return Money(self.cents + other.cents)\n    def __repr__(self):\n        return f"Money({self.cents})"\n\ntotal = Money(150) + Money(75)\n',
  },
  {
    id: "raise-errors",
    title: "Raising errors",
    topic: 'errors',
    level: 4,
    questions: ['broke', 'decide'],
    keywords: ['raise', 'error', 'exception', 'valueerror', 'keyerror', 'try', 'except', 'refuse', 'invalid'],
    explanation:
      "raise ValueError(\"why\") stops the function at once and hands the problem to whoever called it. Raise when asked to do something impossible (withdraw too much, load a container that isn't there) instead of quietly doing nothing. Check first and raise before changing anything, so a refused call leaves things as they were. try/except catches an error.",
    code: "def withdraw(balance, amount):\n    if amount > balance:\n        raise ValueError(\"not enough money\")\n    return balance - amount\n\ntry:\n    withdraw(10, 50)\nexcept ValueError as e:\n    message = str(e)   # \"not enough money\"\n",
  },
  {
    id: "nouns-and-verbs",
    title: "Word problem to classes",
    topic: 'patterns',
    level: 4,
    questions: ['solve', 'organize'],
    keywords: ['design', 'ood', 'oop', 'object', 'oriented', 'noun', 'verb', 'class', 'model', 'interview', 'word', 'problem'],
    explanation:
      "For an object-oriented design question, underline the nouns and the verbs. Nouns that hold data or do things become classes (Ship, Container, Yard); nouns that are just data become fields or plain lists (a manifest of codes). Verbs become methods on the class that owns the data they change (ship.take_off, port.arrive). Say this plan out loud before writing code.",
    code: "# \"A ship has a manifest of containers. It comes into port and unloads them into the yard.\"\n# nouns: ship, manifest, container, port, yard   -> classes (manifest is just a list)\n# verbs: comes into port, unloads                -> port.arrive(ship), crane.unload(...)\nclass Ship:\n    def __init__(self, name, manifest):\n        self.name = name\n        self.manifest = list(manifest)\n",
  },
  {
    id: "single-responsibility",
    title: "One job per class",
    topic: 'patterns',
    level: 4,
    questions: ['organize', 'solve'],
    keywords: ['single', 'responsibility', 'srp', 'design', 'job', 'split', 'coordinator', 'manager', 'small'],
    explanation:
      "Give each class one job: a Yard stores containers, a Ship tracks its cargo, a Crane moves one container, a Port coordinates them. Small classes with one job are easier to explain, test and change. When a class keeps growing, look for a noun inside it that wants to be its own class.",
    code: "class Yard:      # stores containers\n    pass\n\nclass Crane:     # moves one container between a ship and the yard\n    pass\n\nclass Port:      # coordinates: ships arrive, get worked, depart\n    def __init__(self):\n        self.yard = Yard()\n        self.crane = Crane()\n",
  },
  {
    id: "super",
    title: "super(): the parent's version",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['super', 'parent', 'inherit', 'inheritance', 'extend', 'override', 'init', 'child', 'base'],
    explanation:
      "In a child class, super() reaches the parent class. super().__init__(...) lets the parent set up its part before the child adds its own. super().method() runs the parent's version of a method you have overridden, so you can add to it instead of copying it.",
    code: "class Animal:\n    def __init__(self, name):\n        self.name = name\n\n    def describe(self):\n        return f\"{self.name} the animal\"\n\n\nclass Dog(Animal):                  # Dog inherits from Animal\n    def __init__(self, name, breed):\n        super().__init__(name)      # Animal sets self.name\n        self.breed = breed          # then Dog adds its own data\n\n    def describe(self):             # override...\n        return super().describe() + f\", a {self.breed}\"   # ...and build on the parent's\n\n\ntext = Dog(\"Rex\", \"collie\").describe()   # \"Rex the animal, a collie\"\n",
  },
  {
    id: "class-methods",
    title: "Class methods and static methods",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['classmethod', 'staticmethod', 'decorator', 'cls', 'factory', 'class', 'method', 'static', 'alternative', 'constructor'],
    explanation:
      "@classmethod gets the class itself as cls instead of an object, which makes it handy for another way to build objects (Point.origin()). @staticmethod gets neither: it is a plain function kept inside the class because it belongs with it.",
    code: "class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    @classmethod\n    def origin(cls):                # cls is Point (or a subclass)\n        return cls(0, 0)\n\n    @staticmethod\n    def distance(a, b):             # no self, no cls: just a helper\n        return abs(a.x - b.x) + abs(a.y - b.y)\n\n\nstart = Point.origin()              # called on the class\nsteps = Point.distance(start, Point(3, 4))   # 7\n",
  },
  {
    id: "properties",
    title: "Properties: computed attributes",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['property', 'getter', 'setter', 'decorator', 'computed', 'attribute', 'read', 'only', 'validate'],
    explanation:
      "@property lets a method be read like an attribute, without brackets: rect.area instead of rect.area(). Use it for values worked out from other data. Add a @name.setter to check a value before it is saved.",
    code: "class Temperature:\n    def __init__(self, celsius):\n        self.celsius = celsius\n\n    @property\n    def fahrenheit(self):           # read it like data: t.fahrenheit\n        return self.celsius * 9 / 5 + 32\n\n    @fahrenheit.setter\n    def fahrenheit(self, value):    # runs on t.fahrenheit = ...\n        self.celsius = (value - 32) * 5 / 9\n\n\nt = Temperature(100)\nhot = t.fahrenheit                  # 212.0, no brackets\nt.fahrenheit = 32                   # t.celsius is now 0.0\n",
  },
  {
    id: "isinstance",
    title: "Checking an object's class",
    topic: 'objects',
    level: 4,
    questions: ['organize'],
    keywords: ['isinstance', 'type', 'class', 'check', 'kind', 'subclass', 'instance', 'issubclass'],
    explanation:
      "isinstance(x, Dog) is True when x is a Dog or a kind of Dog (a subclass). It is how __eq__ checks it is comparing like with like. type(x) gives the exact class, and type(x).__name__ its name as text.",
    code: "class Animal:\n    pass\n\n\nclass Dog(Animal):\n    pass\n\n\nrex = Dog()\na = isinstance(rex, Dog)            # True\nb = isinstance(rex, Animal)         # True: a Dog is an Animal\nc = isinstance(5, Dog)              # False\nname = type(rex).__name__           # \"Dog\"\n",
  },
]

/** Each language's glossary. */
export const CARDS: Record<Language, SyntaxCard[]> = { python: PYTHON_CARDS, javascript: JS_CARDS, php: PHP_CARDS }

/** The glossary entry with that id in a language's glossary. */
export const cardFor = (language: Language, id: string) => CARDS[language].find((c) => c.id === id)

export type GroupBy = 'topic' | 'level' | 'question'

/** The groups a glossary sorts into: Python and JavaScript share these; SQL has its own. */
export interface GroupLists {
  topics: { id: string; label: string }[]
  levels: { id: Level; label: string }[]
  questions: { id: string; label: string }[]
}

export const CODE_GROUPS: GroupLists = { topics: TOPICS, levels: LEVELS, questions: QUESTIONS }

export interface CardGroup {
  id: string
  label: string
  cards: SyntaxCard[]
}

/**
 * Sort cards into groups: by topic, by learning path (in path order), or by question.
 * A card can sit under several questions. Empty groups are left out.
 */
export function groupCards(cards: SyntaxCard[], by: GroupBy, lists: GroupLists = CODE_GROUPS): CardGroup[] {
  const groups =
    by === 'topic'
      ? lists.topics.map((t) => ({ id: t.id, label: t.label, cards: cards.filter((c) => c.topic === t.id) }))
      : by === 'level'
        ? lists.levels.map((l) => ({ id: String(l.id), label: l.label, cards: cards.filter((c) => c.level === l.id) }))
        : lists.questions.map((q) => ({ id: q.id, label: q.label, cards: cards.filter((c) => (c.questions as string[]).includes(q.id)) }))
  return groups.filter((g) => g.cards.length > 0)
}

/** Rank cards by how many query words match their title or keywords. */
export function searchCards(query: string, cards = PYTHON_CARDS): SyntaxCard[] {
  const words = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  if (words.length === 0) return cards
  return cards
    .map((card) => {
      const hay = [...card.keywords, ...card.title.toLowerCase().split(/[^a-z0-9]+/)]
      return { card, score: words.filter((w) => hay.includes(w)).length }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.card)
}
