<?php
// Runs PHP that src/php/instrument.ts rewrote and records a snapshot of the variables before
// each statement: the same TraceResult JSON that src/python/tracer.py and src/js/runtime.ts
// make, so the visualizer, history and console don't need to know which language ran.
//
// src/php/runtime.ts puts this file in front of a few lines that read the request, eval() the
// learner's code at the top level (so its variables are real globals), and print the result.
// Everything here starts with __ct or __Ct, and the snapshots leave such names out.

/** Thrown when a traced run takes too many steps; never reported as the program's own error. */
final class __CtStop extends Error {}

/** Thrown when a test case with a step budget goes over it. */
final class __CtSlow extends Error {}

final class __Ct
{
    const MAX_LIST_ITEMS = 64;
    /** A variable's own array can be longer, so the boxes around a pointer far into it can still be drawn. */
    const MAX_TOP_ITEMS = 200;
    const MAX_DEPTH = 3;
    const MAX_BRIEF = 60;
    const MAX_OTHER = 80;
    const MAX_NODES = 60;
    const MAX_NODE_FIELDS = 12;
    const TEST_SECONDS = 2.0;
    /** How far a returned linked list is followed before it counts as looping forever. */
    const MAX_LIST_NODES = 100000;
    const MODULE = '<module>';
    /** Variables PHP gives every program, not the learner's. */
    const SKIP = ['GLOBALS' => 1, '_GET' => 1, '_POST' => 1, '_COOKIE' => 1, '_FILES' => 1, '_SERVER' => 1, '_ENV' => 1, '_REQUEST' => 1, '_SESSION' => 1, 'argv' => 1, 'argc' => 1, 'http_response_header' => 1, 'php_errormsg' => 1];

    static string $mode = 'trace';
    static int $maxSteps = 2000;
    static array $steps = [];
    static array $console = [];
    static string $stdout = '';
    static bool $truncated = false;
    /** The calls running now, outermost first (see frame()). */
    static array $stack = [];
    static int $nextFrame = 1;
    /** The calls an error went up through, by the error object. */
    static ?WeakMap $traces = null;
    /** The same number for the same object, for the whole run. */
    static ?WeakMap $ids = null;
    static int $nextId = 1;
    /** Set while a step's snapshot is taken: the class instances its variables reach, by id. */
    static ?array $heap = null;
    // Untraced test runs count statements and watch the clock instead.
    static int $count = 0;
    static float $limit = INF;
    static float $deadline = 0.0;

    static function frame(string $func, array $captured = [], array $params = []): array
    {
        return [
            'id' => self::$nextFrame++, 'func' => $func, 'line' => self::top()['line'] ?? 1,
            'hidden' => [], 'pending' => null, 'captured' => $captured, 'params' => $params,
            'args' => null, 'ret' => null, 'threw' => false, 'returned' => null, 'vars' => null, 'self' => null,
        ];
    }

    static function top(): ?array
    {
        $n = count(self::$stack);
        return $n ? self::$stack[$n - 1] : null;
    }

    static function &topRef(): ?array
    {
        $null = null;
        $n = count(self::$stack);
        if (!$n) return $null;
        return self::$stack[$n - 1];
    }

    // ---- steps ----

    static function snapshot(array &$frame, int $line, array $vars, ?object $self): void
    {
        if (count(self::$steps) >= self::$maxSteps) {
            self::$truncated = true;
            throw new __CtStop('step limit');
        }
        $outer = [];
        self::$heap = [];
        try {
            $shown = self::variables($vars, $self);
            // Nodes the calls further out hold (the whole tree while a recursive call looks at one
            // branch), so the drawing keeps its context.
            foreach (self::$stack as $other) {
                if ($other['id'] === $frame['id'] || $other['func'] === self::MODULE || $other['vars'] === null) continue;
                foreach (self::variables($other['vars'], $other['self']) as $v) self::refs($v, $outer);
            }
        } finally {
            $nodes = self::$heap;
            self::$heap = null;
        }
        $step = ['line' => $line, 'func' => $frame['func'], 'frame' => $frame['id'], 'vars' => (object) $shown, 'hidden' => (object) $frame['hidden'], 'stdout' => self::$stdout];
        if ($frame['args'] === null) {
            $parts = [];
            foreach ($frame['params'] as $p) {
                if (array_key_exists(substr($p, 1), $vars)) $parts[] = $p . '=' . self::brief($vars[substr($p, 1)])[0];
            }
            $frame['args'] = implode(', ', $parts);
        }
        $waiting = [];
        foreach (self::$stack as $f) {
            if ($f['id'] !== $frame['id']) $waiting[] = self::site($f, $f['line']);
        }
        if ($waiting) {
            $waiting[] = self::site($frame, $line);
            $step['stack'] = $waiting;
        }
        if ($frame['returned'] !== null) {
            $step['returned'] = $frame['returned'];
            $frame['returned'] = null;
        }
        if ($nodes) {
            $step['nodes'] = (object) $nodes;
            if ($outer) $step['outer'] = array_values(array_unique($outer));
        }
        $captured = array_values(array_filter($frame['captured'], fn ($n) => array_key_exists($n, $shown)));
        if ($captured) $step['captured'] = $captured;
        if ($frame['pending'] !== null) {
            $step['ran'] = (object) $frame['pending'];
            $frame['pending'] = null;
        }
        self::$steps[] = $step;
    }

    static function site(array $f, int $at): array
    {
        $site = ['func' => $f['func'], 'line' => $at, 'frame' => $f['id']];
        if ($f['func'] !== self::MODULE && $f['args'] !== null) $site['args'] = $f['args'];
        return $site;
    }

    /** A frame's variables as the visualizer shows them: `$name` => value, the runtime's own left out. */
    static function variables(array $vars, ?object $self): array
    {
        $out = [];
        if ($self !== null) $out['$this'] = self::serialize($self);
        foreach ($vars as $name => $value) {
            $name = (string) $name;
            if (isset(self::SKIP[$name]) || str_starts_with($name, '__ct')) continue;
            $out['$' . $name] = self::serialize($value);
        }
        return $out;
    }

    /** Writes from echo, print and warnings, merged per line and step. */
    static function write(string $stream, string $text, ?int $line = null): void
    {
        if ($stream === 'stdout') self::$stdout .= $text;
        if ($line === null) $line = self::$stack ? self::top()['line'] : null;
        $n = count(self::$console);
        $step = count(self::$steps);
        if ($n && self::$console[$n - 1]['stream'] === $stream && self::$console[$n - 1]['line'] === $line && self::$console[$n - 1]['step'] === $step) {
            self::$console[$n - 1]['text'] .= $text;
        } else {
            self::$console[] = ['stream' => $stream, 'text' => $text, 'line' => $line, 'step' => $step];
        }
    }

    /** The calls running now, as a traceback, outermost first. */
    static function trace(): array
    {
        return array_map(fn ($f) => ['line' => $f['line'], 'func' => $f['func']], self::$stack);
    }

    // ---- values ----

    static function objectId(object $o): int
    {
        if (self::$ids === null) self::$ids = new WeakMap();
        if (!isset(self::$ids[$o])) self::$ids[$o] = self::$nextId++;
        return self::$ids[$o];
    }

    static function quote(string $s): string
    {
        return "'" . str_replace(['\\', "'", "\n", "\t"], ['\\\\', "\\'", '\\n', '\\t'], $s) . "'";
    }

    static function clip(string $text, int $max = self::MAX_OTHER): string
    {
        return strlen($text) > $max ? substr($text, 0, $max - 1) . '…' : $text;
    }

    /** A traced value as the visualizer draws it (see Value in src/types.ts). */
    static function serialize(mixed $v, int $depth = 0): array
    {
        if ($v === null) return ['type' => 'prim', 'repr' => 'null', 'value' => null, 't' => 'null'];
        if (is_bool($v)) return ['type' => 'prim', 'repr' => $v ? 'true' : 'false', 'value' => $v, 't' => 'bool'];
        if (is_int($v)) return ['type' => 'prim', 'repr' => (string) $v, 'value' => $v, 't' => 'int'];
        if (is_float($v)) {
            $p = ['type' => 'prim', 'repr' => self::floatText($v), 't' => 'float'];
            // JSON has no INF or NAN, so those keep only their text.
            if (is_finite($v)) $p['value'] = $v;
            return $p;
        }
        if (is_string($v)) return ['type' => 'prim', 'repr' => self::quote($v), 'value' => $v, 't' => 'string'];
        $limit = $depth === 0 ? self::MAX_TOP_ITEMS : self::MAX_LIST_ITEMS;
        if (is_array($v)) {
            if ($depth >= self::MAX_DEPTH) return ['type' => 'other', 'repr' => self::shortText($v), 't' => 'array'];
            $n = count($v);
            if (array_is_list($v)) {
                $items = [];
                foreach ($v as $i => $item) {
                    if ($i >= $limit) break;
                    $items[] = self::serialize($item, $depth + 1);
                }
                return ['type' => 'list', 'items' => $items, 'truncated' => $n > $limit, 't' => 'array'];
            }
            $entries = [];
            foreach ($v as $k => $item) {
                if (count($entries) >= self::MAX_LIST_ITEMS) break;
                $entries[] = [self::serialize($k, $depth + 1), self::serialize($item, $depth + 1)];
            }
            return ['type' => 'dict', 'entries' => $entries, 'truncated' => $n > self::MAX_LIST_ITEMS, 't' => 'array'];
        }
        if ($v instanceof Closure) {
            $out = ['type' => 'other', 'repr' => 'Closure', 't' => 'Closure'];
            if ($depth >= self::MAX_DEPTH) return $out;
            $captured = [];
            foreach ((new ReflectionFunction($v))->getClosureUsedVariables() as $k => $val) $captured['$' . $k] = self::serialize($val, $depth + 1);
            if ($captured) $out['captured'] = (object) $captured;
            return $out;
        }
        if (is_object($v)) {
            $cls = get_class($v);
            if ($v instanceof UnitEnum) return ['type' => 'other', 'repr' => $cls . '::' . $v->name, 't' => $cls];
            if ($v instanceof Throwable || $v instanceof Generator || $v instanceof DateTimeInterface) {
                return ['type' => 'other', 'repr' => self::clip($v instanceof Throwable ? $cls . ': ' . $v->getMessage() : $cls), 't' => $cls];
            }
            $id = self::objectId($v);
            $listLike = $v instanceof SplDoublyLinkedList || $v instanceof SplFixedArray || $v instanceof SplHeap || $v instanceof SplPriorityQueue || $v instanceof SplObjectStorage;
            if ($listLike || $v instanceof ArrayObject || $v instanceof ArrayIterator || $v instanceof stdClass) {
                if ($depth >= self::MAX_DEPTH) return ['type' => 'other', 'repr' => $cls, 't' => $cls];
                if ($listLike) {
                    $all = self::splItems($v);
                    $items = array_map(fn ($x) => self::serialize($x, $depth + 1), array_slice($all, 0, $limit));
                    $out = ['type' => 'list', 'items' => $items, 'truncated' => count($all) > $limit, 't' => $cls, 'id' => $id];
                    if ($v instanceof SplObjectStorage) $out['set'] = true;
                    return $out;
                }
                $data = $v instanceof stdClass ? get_object_vars($v) : $v->getArrayCopy();
                $entries = [];
                foreach ($data as $k => $item) {
                    if (count($entries) >= self::MAX_LIST_ITEMS) break;
                    $entries[] = [self::serialize($k, $depth + 1), self::serialize($item, $depth + 1)];
                }
                return ['type' => 'dict', 'entries' => $entries, 'truncated' => count($data) > self::MAX_LIST_ITEMS, 't' => $cls, 'id' => $id];
            }
            // An object of the learner's classes (a ListNode, a TreeNode, a Ship): drawn as a node.
            if (self::$heap !== null) return self::nodeRef($v, $cls, $id);
            if ($depth >= self::MAX_DEPTH) return ['type' => 'other', 'repr' => $cls, 't' => $cls];
            $entries = [];
            foreach (self::fields($v) as $k => $item) $entries[] = [self::serialize($k, $depth + 1), self::serialize($item, $depth + 1)];
            return ['type' => 'dict', 'entries' => $entries, 'truncated' => false, 't' => $cls, 'id' => $id];
        }
        return ['type' => 'other', 'repr' => get_debug_type($v), 't' => get_debug_type($v)];
    }

    static function floatText(float $f): string
    {
        if (is_nan($f)) return 'NAN';
        if (is_infinite($f)) return $f > 0 ? 'INF' : '-INF';
        return var_export($f, true);
    }

    /** What an SPL list holds, bottom to top (a heap or priority queue in the order it would give them out). */
    static function splItems(object $v): array
    {
        if ($v instanceof SplFixedArray) return $v->toArray();
        if ($v instanceof SplDoublyLinkedList) {
            // Read by index, which never changes it (iterating a queue in delete mode would). A stack
            // counts its indexes from the top, so it is turned round to read bottom to top.
            $n = count($v);
            $out = [];
            for ($i = 0; $i < min($n, self::MAX_TOP_ITEMS + 1); $i++) $out[] = $v->offsetGet($i);
            return ($v->getIteratorMode() & SplDoublyLinkedList::IT_MODE_LIFO) ? array_reverse($out) : $out;
        }
        $out = [];
        if ($v instanceof SplObjectStorage) {
            foreach ($v as $i => $o) $out[] = $o;
            return $out;
        }
        $copy = clone $v;
        if ($copy instanceof SplPriorityQueue) $copy->setExtractFlags(SplPriorityQueue::EXTR_DATA);
        foreach ($copy as $x) {
            $out[] = $x;
            if (count($out) > self::MAX_TOP_ITEMS) break;
        }
        return $out;
    }

    /** An object's fields, private and protected ones too, by their plain names. */
    static function fields(object $o): array
    {
        $out = [];
        foreach ((array) $o as $k => $v) {
            $k = (string) $k;
            if ($k !== '' && $k[0] === "\0") $k = substr($k, strrpos($k, "\0") + 1);
            if (!array_key_exists($k, $out)) $out[$k] = $v;
            if (count($out) >= self::MAX_NODE_FIELDS) break;
        }
        return $out;
    }

    /** A class instance as a `ref`, listing it (and what it reaches) in the snapshot's nodes. */
    static function nodeRef(object $o, string $cls, int $id): array
    {
        $key = (string) $id;
        if (!isset(self::$heap[$key]) && count(self::$heap) < self::MAX_NODES) {
            self::$heap[$key] = ['cls' => $cls, 'fields' => []]; // listed before its fields, so a cycle stops here
            $fields = [];
            foreach (self::fields($o) as $k => $v) {
                if ($v instanceof Closure) continue;
                $fields[] = [$k, self::serialize($v, 1)];
            }
            // Static properties live on the class, shared by every object of it: `static $manifest = []`.
            $shared = [];
            foreach ((new ReflectionClass($o))->getProperties(ReflectionProperty::IS_STATIC) as $p) {
                if (count($shared) >= self::MAX_NODE_FIELDS) break;
                if (!$p->isInitialized()) continue;
                $name = 'static ' . $p->getName();
                $fields[] = [$name, self::serialize($p->getValue(), 1)];
                $shared[] = $name;
            }
            self::$heap[$key]['fields'] = $fields;
            if ($shared) self::$heap[$key]['fromClass'] = $shared;
        }
        return ['type' => 'ref', 'id' => $id, 'cls' => $cls];
    }

    /** The node ids a serialized value points at, added to `out`. */
    static function refs(array $v, array &$out): void
    {
        if ($v['type'] === 'ref') $out[] = (string) $v['id'];
        elseif ($v['type'] === 'list') foreach ($v['items'] as $i) self::refs($i, $out);
        elseif ($v['type'] === 'dict') foreach ($v['entries'] as [$k, $val]) { self::refs($k, $out); self::refs($val, $out); }
    }

    static function shortText(array $a): string
    {
        $n = count($a);
        return '[…' . $n . ' item' . ($n === 1 ? '' : 's') . ']';
    }

    /** A recorded value: its text (short), and the number when it is one. */
    static function brief(mixed $v): array
    {
        if (is_int($v)) return [(string) $v, $v];
        if (is_float($v)) return [self::floatText($v), is_finite($v) ? $v : null];
        if (is_string($v)) return [self::clip(self::quote(substr($v, 0, self::MAX_BRIEF + 1)), self::MAX_BRIEF), null];
        $saved = self::$heap;
        self::$heap = null;
        try {
            $text = self::text(self::serialize($v, self::MAX_DEPTH - 1));
        } catch (Throwable) {
            $text = '?';
        } finally {
            self::$heap = $saved;
        }
        return [self::clip($text, self::MAX_BRIEF), null];
    }

    /** A serialized value as PHP code would write it (the same rules as src/viz/format.ts). */
    static function text(array $v): string
    {
        switch ($v['type']) {
            case 'prim':
            case 'other':
                return $v['repr'];
            case 'ref':
                return $v['cls'];
            case 'list':
                $inner = implode(', ', array_map([self::class, 'text'], $v['items'])) . ($v['truncated'] ? ', …' : '');
                return ($v['t'] ?? 'array') === 'array' ? "[$inner]" : $v['t'] . " [$inner]";
            case 'dict':
                if (($v['t'] ?? 'array') === 'array') {
                    $parts = array_map(fn ($e) => self::text($e[0]) . ' => ' . self::text($e[1]), $v['entries']);
                    return '[' . implode(', ', $parts) . ($v['truncated'] ? ', …' : '') . ']';
                }
                // An object's fields, the way src/viz/format.ts writes them: `stdClass { a: 1 }`.
                $parts = array_map(function ($e) {
                    $k = $e[0]['value'] ?? null;
                    $key = is_string($k) && preg_match('/^[A-Za-z_]\w*$/', $k) ? $k : self::text($e[0]);
                    return $key . ': ' . self::text($e[1]);
                }, $v['entries']);
                return $parts ? $v['t'] . ' { ' . implode(', ', $parts) . ($v['truncated'] ? ', …' : '') . ' }' : $v['t'] . ' {}';
        }
        return '?';
    }

    // ---- linked lists and trees ----

    /** A JSON argument as the linked list or tree it stands for (see NodeIo in src/types.ts). */
    static function toNodes(mixed $value, string $kind): mixed
    {
        if ($kind === 'lists') return array_map(fn ($v) => self::toNodes($v, 'list'), $value);
        if ($kind === 'list' || $kind === 'cycle') {
            $values = $kind === 'cycle' ? $value['values'] : $value;
            $pos = $kind === 'cycle' ? ($value['pos'] ?? -1) : -1;
            $nodes = array_map(fn ($v) => new ListNode($v), $values);
            foreach ($nodes as $i => $n) $n->next = $nodes[$i + 1] ?? null;
            if ($nodes && $pos >= 0 && $pos < count($nodes)) $nodes[count($nodes) - 1]->next = $nodes[$pos];
            return $nodes[0] ?? null;
        }
        if (!$value || $value[0] === null) return null;
        $root = new TreeNode($value[0]);
        $queue = [$root];
        $i = 1;
        for ($q = 0; $q < count($queue) && $i < count($value); $q++) {
            foreach (['left', 'right'] as $side) {
                if ($i < count($value) && $value[$i] !== null) {
                    $child = new TreeNode($value[$i]);
                    $queue[$q]->$side = $child;
                    $queue[] = $child;
                }
                $i++;
            }
        }
        return $root;
    }

    /** A returned linked list or tree as JSON, the way the tests write it. */
    static function fromNodes(mixed $value, string $kind): mixed
    {
        if ($value === null) return [];
        if ($kind === 'lists') return array_map(fn ($v) => self::fromNodes($v, 'list'), $value);
        if ($kind === 'list' || $kind === 'cycle') {
            if (!is_object($value) || !property_exists($value, 'next')) throw new TypeError('return the first node of the list (a ListNode), not ' . self::text(self::serialize($value)));
            $out = [];
            for ($n = $value; $n; $n = $n->next) {
                $out[] = $n->val;
                if (count($out) > self::MAX_LIST_NODES) throw new Error("the list you returned never ends: some node's next leads back into it");
            }
            return $out;
        }
        if (!is_object($value) || !property_exists($value, 'left')) throw new TypeError('return the root of the tree (a TreeNode), not ' . self::text(self::serialize($value)));
        $out = [];
        $queue = [$value];
        for ($q = 0; $q < count($queue); $q++) {
            if (count($queue) > self::MAX_LIST_NODES) throw new Error('the tree you returned loops back on itself');
            $n = $queue[$q];
            if (!$n) {
                $out[] = null;
                continue;
            }
            $out[] = $n->val;
            $queue[] = $n->left ?? null;
            $queue[] = $n->right ?? null;
        }
        while ($out && end($out) === null) array_pop($out);
        return $out;
    }
}

// ---- what the rewritten code calls ----

/** A step: before a statement runs, with every variable in scope. */
function __ct_s(int $line, ?array $vars = null, ?object $self = null): bool
{
    if (__Ct::$mode !== 'trace') {
        if (++__Ct::$count > __Ct::$limit) throw new __CtSlow('too slow');
        if ((__Ct::$count & 1023) === 0 && microtime(true) > __Ct::$deadline) {
            if (__Ct::$limit < INF) throw new __CtSlow('too slow');
            throw new Error('took too long');
        }
        return true;
    }
    $frame = &__Ct::topRef();
    if ($frame === null) return true;
    $frame['line'] = $line;
    $frame['vars'] = $vars ?? [];
    $frame['self'] = $self;
    __Ct::snapshot($frame, $line, $vars ?? [], $self);
    return true;
}

/** A part of an assignment or test, recorded as it runs. */
function __ct_r(int $id, mixed $value): mixed
{
    $frame = &__Ct::topRef();
    if ($frame !== null) $frame['pending'][$id] = __Ct::brief($value);
    return $value;
}

/** Whether an `if`, `while` or `for` test came out true. */
function __ct_b(int $id, mixed $value): mixed
{
    $frame = &__Ct::topRef();
    if ($frame !== null) $frame['pending'][$id] = [$value ? 'true' : 'false', null];
    return $value;
}

/** What a `return` hands back. */
function __ct_v(mixed $value): mixed
{
    $frame = &__Ct::topRef();
    if ($frame !== null) $frame['ret'] = __Ct::brief($value);
    return $value;
}

/** How many items a foreach goes over. */
function __ct_c(int $id, mixed $value): mixed
{
    if (is_array($value) || $value instanceof Countable) {
        $frame = &__Ct::topRef();
        $n = count($value);
        if ($frame !== null) $frame['pending'][$id] = [(string) $n, $n];
    }
    return $value;
}

/** Which item a `foreach ($nums as $n)` is on, for the arrow under nums. */
function __ct_h(string $key, int $index): void
{
    $frame = &__Ct::topRef();
    if ($frame !== null) $frame['hidden'][$key] = $index;
}

/** A function starts. */
function __ct_e(string $func, array $captured = [], array $params = []): void
{
    __Ct::$stack[] = __Ct::frame($func, $captured, $params);
}

/** A function ends: its variables as it leaves, for the final picture when it was the last one running. */
function __ct_o(array $vars = [], ?object $self = null): void
{
    $frame = array_pop(__Ct::$stack);
    if ($frame === null) return;
    // The final state of the program, or of the problem's function when it was called.
    if (!__Ct::$stack && $frame['vars'] !== null && !__Ct::$truncated) {
        try {
            __Ct::snapshot($frame, $frame['line'], $vars, $self);
        } catch (__CtStop) {
        }
    }
    $caller = &__Ct::topRef();
    if ($caller !== null && !$frame['threw']) $caller['returned'] = ['func' => $frame['func'], 'value' => $frame['ret'] ?? __Ct::brief(null)];
}

/** An error is leaving a function: remember where it went through, the first time it's seen. */
function __ct_x(Throwable $err): void
{
    $frame = &__Ct::topRef();
    if ($frame !== null) $frame['threw'] = true;
    if ($err instanceof __CtStop || $err instanceof __CtSlow) return;
    if (__Ct::$traces === null) __Ct::$traces = new WeakMap();
    if (!isset(__Ct::$traces[$err])) __Ct::$traces[$err] = __Ct::trace();
}

/**
 * An arrow function's body, `fn($x) => $x * 2`, which can't hold statements: run here, so it still
 * gets a frame and a step. Untraced, only the body comes.
 */
function __ct_a(mixed ...$args): mixed
{
    if (count($args) === 1) {
        __ct_s(0);
        return $args[0]();
    }
    [$name, $line, $params, $vars, $body] = $args;
    __ct_e($name, [], $params);
    try {
        __ct_s($line, $vars);
        return __ct_v($body());
    } catch (Throwable $e) {
        __ct_x($e);
        throw $e;
    } finally {
        __ct_o($vars);
    }
}

// ---- running a request ----

final class __CtRun
{
    static array $req = [];
    static ?array $error = null;
    static mixed $result = null;
    static bool $hasResult = false;
    static ?array $tests = null;
    static bool $done = false;
    static bool $printed = false;

    static function begin(array $req): void
    {
        self::$req = $req;
        __Ct::$mode = $req['mode'];
        __Ct::$maxSteps = $req['maxSteps'] ?? 2000;
        __Ct::$deadline = microtime(true) + __Ct::TEST_SECONDS;
        // The node classes LeetCode defines for linked list and tree problems, unless the code declares its own.
        $classes = $req['classes'] ?? [];
        if (!in_array('listnode', $classes, true)) {
            eval('class ListNode { public $val = 0; public $next = null; function __construct($val = 0, $next = null) { $this->val = $val; $this->next = $next; } }');
        }
        if (!in_array('treenode', $classes, true)) {
            eval('class TreeNode { public $val = null; public $left = null; public $right = null; function __construct($val = 0, $left = null, $right = null) { $this->val = $val; $this->left = $left; $this->right = $right; } }');
        }
        set_error_handler([self::class, 'warning']);
        register_shutdown_function([self::class, 'shutdown']);
        // Everything the program writes comes here, a piece at a time, with the line that wrote it.
        ob_start(function (string $text) {
            if ($text !== '' && __Ct::$mode === 'trace') __Ct::write('stdout', $text);
            return '';
        }, 1);
        if (__Ct::$mode === 'trace') __ct_e(__Ct::MODULE);
    }

    /** Warnings and notices go to the console as stderr, on their line. */
    static function warning(int $no, string $message, string $file, int $line): bool
    {
        if (__Ct::$mode !== 'trace') return true;
        $label = match ($no) {
            E_NOTICE, E_USER_NOTICE => 'Notice',
            E_DEPRECATED, E_USER_DEPRECATED => 'Deprecated',
            E_USER_ERROR => 'Error',
            default => 'Warning',
        };
        __Ct::write('stderr', "$label: $message\n", self::inCode($file) ? $line : null);
        return true;
    }

    /** Whether a file name is the learner's code (eval()'d), not this runtime. */
    static function inCode(string $file): bool
    {
        return str_contains($file, "eval()'d code");
    }

    static function errorText(Throwable $e): string
    {
        return get_class($e) . ': ' . $e->getMessage();
    }

    /** The error the program stopped with, with the calls it went up through. */
    static function fail(Throwable $e): void
    {
        $frame = &__Ct::topRef();
        if ($frame !== null) $frame['threw'] = true;
        if ($e instanceof __CtStop) return;
        $trace = (__Ct::$traces !== null && isset(__Ct::$traces[$e])) ? __Ct::$traces[$e] : __Ct::trace();
        $line = self::inCode($e->getFile()) ? $e->getLine() : ($trace ? end($trace)['line'] : null);
        if ($trace && $line !== null) $trace[count($trace) - 1]['line'] = $line;
        $kind = $e instanceof ParseError ? 'syntax' : 'runtime';
        self::$error = ['kind' => $kind, 'message' => self::errorText($e), 'line' => $line, 'traceback' => $trace];
    }

    /** After the code itself ran: its final picture, then the problem's function (traced) or the tests. */
    static function after(array $globals): void
    {
        if (__Ct::$mode === 'trace') {
            __ct_o($globals);
            $call = self::$req['call'] ?? null;
            if ($call && self::$error === null && !__Ct::$truncated) self::call($call);
        } elseif (self::$error === null) {
            self::tests();
        }
        self::$done = true;
        self::print();
    }

    static function call(array $call): void
    {
        $name = $call['name'];
        $io = self::$req['io'] ?? null;
        try {
            if (!function_exists($name)) throw new Error("define a function named $name");
            $args = self::callArgs($call['args'], $io);
            $raw = $name(...$args);
            self::$result = __Ct::serialize(self::answer($raw, $io));
            self::$hasResult = true;
        } catch (Throwable $e) {
            self::fail($e);
        }
    }

    static function callArgs(array $args, ?array $io): array
    {
        $out = [];
        foreach ($args as $i => $a) $out[] = ($io['args'][$i] ?? null) ? __Ct::toNodes($a, $io['args'][$i]) : $a;
        return $out;
    }

    static function answer(mixed $value, ?array $io): mixed
    {
        return ($io['result'] ?? null) ? __Ct::fromNodes($value, $io['result']) : $value;
    }

    /** Each test case, untraced: what came back (as JSON for comparing, and as PHP text). */
    static function tests(): void
    {
        $name = self::$req['name'];
        $io = self::$req['io'] ?? null;
        // Several classes ("Container,Yard") are all checked for, and the tests' code uses each by name.
        $names = array_map('trim', explode(',', $name));
        $missing = null;
        foreach ($names as $n) {
            if (!(function_exists($n) || class_exists($n))) {
                $missing = $n;
                break;
            }
        }
        $out = [];
        foreach (self::$req['tests'] as $c) {
            // Classes are named with a capital letter (Dog), functions without (twoSum).
            if ($missing !== null) {
                $what = count($names) > 1 || ctype_upper($missing[0]) ? 'class' : 'function';
                $out[] = ['passed' => false, 'got' => null, 'error' => "define a $what named $missing"];
                continue;
            }
            $max = $c['maxSteps'] ?? null;
            $counted = fn () => $max !== null ? ['steps' => __Ct::$count] : [];
            try {
                $args = isset($c['run']) ? [] : self::callArgs($c['args'], $io);
                self::start($max);
                if (isset($c['run'])) {
                    $fn = eval('return function () {' . "\n" . $c['run'] . "\n};");
                    $raw = $fn();
                } else {
                    $raw = $name(...$args);
                }
                $steps = $counted();
                self::start(null);
                $got = isset($c['run']) ? $raw : self::answer($raw, $io);
                $out[] = ['passed' => null, 'json' => $got, 'got' => __Ct::text(__Ct::serialize($got)), 'error' => null] + $steps;
            } catch (__CtSlow) {
                $why = __Ct::$count > $max ? 'still running after ' . number_format($max) . ' steps' : 'ran out of time after ' . number_format(__Ct::$count) . ' steps';
                $out[] = ['passed' => false, 'got' => null, 'error' => "too slow: $why"] + $counted();
            } catch (Throwable $e) {
                $out[] = ['passed' => false, 'got' => null, 'error' => self::errorText($e)] + $counted();
            }
        }
        self::$tests = $out;
    }

    static function start(?int $max): void
    {
        __Ct::$count = 0;
        __Ct::$limit = $max ?? INF;
        __Ct::$deadline = microtime(true) + (self::$req['seconds'] ?? __Ct::TEST_SECONDS);
    }

    /** Runs at the very end, after a fatal error too: prints the result if nothing did yet. */
    static function shutdown(): void
    {
        if (self::$printed) return;
        if (!self::$done && self::$error === null) {
            $last = error_get_last();
            if ($last && in_array($last['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_RECOVERABLE_ERROR], true)) {
                $message = preg_replace('/^Uncaught /', '', strtok($last['message'], "\n"));
                $line = self::inCode($last['file']) ? $last['line'] : null;
                self::$error = ['kind' => $last['type'] === E_PARSE ? 'syntax' : 'runtime', 'message' => $message, 'line' => $line, 'traceback' => __Ct::trace()];
            }
        }
        self::print();
    }

    static function print(): void
    {
        if (self::$printed) return;
        self::$printed = true;
        while (ob_get_level()) ob_end_flush();
        $out = __Ct::$mode === 'trace'
            ? [
                'steps' => __Ct::$steps, 'truncated' => __Ct::$truncated, 'error' => self::$error,
                'stdout' => __Ct::$stdout, 'console' => __Ct::$console, 'result' => self::$hasResult ? self::$result : null,
            ]
            : ['tests' => self::$tests, 'error' => self::$error];
        $json = json_encode($out, JSON_INVALID_UTF8_SUBSTITUTE | JSON_PARTIAL_OUTPUT_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        echo "\x01__CT__", $json;
    }
}
