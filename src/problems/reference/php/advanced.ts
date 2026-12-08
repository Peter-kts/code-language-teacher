import type { PhpReferences } from '../types'

// PHP worked answers for sets/advanced.ts. See ../types.ts. PHP has heaps built in
// (SplMinHeap, SplMaxHeap, SplPriorityQueue), so there is no heap to write first.

export const ADVANCED_PHP: PhpReferences = {
  'last-stone-weight': {
    php: `<?php
function lastStoneWeight($stones) {
    $heap = new SplMaxHeap();
    foreach ($stones as $s) $heap->insert($s);
    while (count($heap) > 1) {
        $a = $heap->extract();
        $b = $heap->extract();
        if ($a !== $b) $heap->insert($a - $b);
    }
    return count($heap) > 0 ? $heap->top() : 0;
}
`,
  },
  'kth-largest': {
    php: `<?php
function findKthLargest($nums, $k) {
    $heap = new SplMinHeap();
    foreach ($nums as $n) {
        $heap->insert($n);
        if (count($heap) > $k) $heap->extract();
    }
    return $heap->top();
}
`,
    slow: `<?php
function findKthLargest($nums, $k) {
    for ($pass = 0; $pass < $k - 1; $pass++) {
        $best = 0;
        for ($i = 0; $i < count($nums); $i++) {
            if ($nums[$i] > $nums[$best]) $best = $i;
        }
        array_splice($nums, $best, 1);
    }
    $best = $nums[0];
    foreach ($nums as $n) {
        if ($n > $best) $best = $n;
    }
    return $best;
}
`,
  },
  'top-k-frequent': {
    php: `<?php
function topKFrequent($nums, $k) {
    $counts = [];
    foreach ($nums as $n) $counts[$n] = ($counts[$n] ?? 0) + 1;
    $heap = new SplMinHeap();
    foreach ($counts as $n => $c) {
        $heap->insert([$c, $n]);
        if (count($heap) > $k) $heap->extract();
    }
    $out = [];
    foreach ($heap as [$c, $n]) $out[] = $n;
    return $out;
}
`,
  },
  'unique-paths': {
    php: `<?php
function uniquePaths($m, $n) {
    $dp = array_fill(0, $m, array_fill(0, $n, 1));
    for ($r = 1; $r < $m; $r++) {
        for ($c = 1; $c < $n; $c++) {
            $dp[$r][$c] = $dp[$r - 1][$c] + $dp[$r][$c - 1];
        }
    }
    return $dp[$m - 1][$n - 1];
}
`,
    slow: `<?php
function uniquePaths($m, $n) {
    if ($m === 1 || $n === 1) return 1;
    return uniquePaths($m - 1, $n) + uniquePaths($m, $n - 1);
}
`,
  },
  'longest-common-subsequence': {
    php: `<?php
function longestCommonSubsequence($text1, $text2) {
    $m = strlen($text1);
    $n = strlen($text2);
    $dp = array_fill(0, $m + 1, array_fill(0, $n + 1, 0));
    for ($i = 1; $i <= $m; $i++) {
        for ($j = 1; $j <= $n; $j++) {
            if ($text1[$i - 1] === $text2[$j - 1]) $dp[$i][$j] = $dp[$i - 1][$j - 1] + 1;
            else $dp[$i][$j] = max($dp[$i - 1][$j], $dp[$i][$j - 1]);
        }
    }
    return $dp[$m][$n];
}
`,
    slow: `<?php
function longestCommonSubsequence($text1, $text2) {
    $best = function ($i, $j) use (&$best, $text1, $text2) {
        if ($i === strlen($text1) || $j === strlen($text2)) return 0;
        if ($text1[$i] === $text2[$j]) return 1 + $best($i + 1, $j + 1);
        return max($best($i + 1, $j), $best($i, $j + 1));
    };
    return $best(0, 0);
}
`,
  },
  'edit-distance': {
    php: `<?php
function minDistance($word1, $word2) {
    $m = strlen($word1);
    $n = strlen($word2);
    $dp = array_fill(0, $m + 1, array_fill(0, $n + 1, 0));
    for ($i = 0; $i <= $m; $i++) $dp[$i][0] = $i;
    for ($j = 0; $j <= $n; $j++) $dp[0][$j] = $j;
    for ($i = 1; $i <= $m; $i++) {
        for ($j = 1; $j <= $n; $j++) {
            if ($word1[$i - 1] === $word2[$j - 1]) $dp[$i][$j] = $dp[$i - 1][$j - 1];
            else $dp[$i][$j] = 1 + min($dp[$i - 1][$j], $dp[$i][$j - 1], $dp[$i - 1][$j - 1]);
        }
    }
    return $dp[$m][$n];
}
`,
    slow: `<?php
function minDistance($word1, $word2) {
    $cost = function ($i, $j) use (&$cost, $word1, $word2) {
        if ($i === strlen($word1)) return strlen($word2) - $j;
        if ($j === strlen($word2)) return strlen($word1) - $i;
        if ($word1[$i] === $word2[$j]) return $cost($i + 1, $j + 1);
        return 1 + min($cost($i + 1, $j), $cost($i, $j + 1), $cost($i + 1, $j + 1));
    };
    return $cost(0, 0);
}
`,
  },
  'trapping-rain-water': {
    php: `<?php
function trap($height) {
    $l = 0;
    $r = count($height) - 1;
    $leftMax = 0;
    $rightMax = 0;
    $water = 0;
    while ($l < $r) {
        if ($height[$l] < $height[$r]) {
            $leftMax = max($leftMax, $height[$l]);
            $water += $leftMax - $height[$l];
            $l++;
        } else {
            $rightMax = max($rightMax, $height[$r]);
            $water += $rightMax - $height[$r];
            $r--;
        }
    }
    return $water;
}
`,
    slow: `<?php
function trap($height) {
    $water = 0;
    for ($i = 0; $i < count($height); $i++) {
        $leftMax = 0;
        for ($j = 0; $j <= $i; $j++) $leftMax = max($leftMax, $height[$j]);
        $rightMax = 0;
        for ($j = $i; $j < count($height); $j++) $rightMax = max($rightMax, $height[$j]);
        $water += min($leftMax, $rightMax) - $height[$i];
    }
    return $water;
}
`,
  },
  'largest-rectangle': {
    php: `<?php
function largestRectangleArea($heights) {
    $stack = []; // indexes of bars, heights going up
    $best = 0;
    for ($i = 0; $i <= count($heights); $i++) {
        $h = $i < count($heights) ? $heights[$i] : 0;
        while (count($stack) > 0 && $heights[end($stack)] >= $h) {
            $j = array_pop($stack);
            $left = count($stack) > 0 ? end($stack) + 1 : 0;
            $best = max($best, $heights[$j] * ($i - $left));
        }
        $stack[] = $i;
    }
    return $best;
}
`,
    slow: `<?php
function largestRectangleArea($heights) {
    $best = 0;
    for ($i = 0; $i < count($heights); $i++) {
        $low = $heights[$i];
        for ($j = $i; $j < count($heights); $j++) {
            $low = min($low, $heights[$j]);
            $best = max($best, $low * ($j - $i + 1));
        }
    }
    return $best;
}
`,
  },
  'merge-k-sorted': {
    php: `<?php
function mergeKLists($lists) {
    $heap = new SplPriorityQueue(); // highest priority first, so the priority is -val
    foreach ($lists as $node) {
        if ($node) $heap->insert($node, -$node->val);
    }
    $dummy = new ListNode();
    $tail = $dummy;
    while (!$heap->isEmpty()) {
        $node = $heap->extract();
        $tail->next = $node;
        $tail = $node;
        if ($node->next) $heap->insert($node->next, -$node->next->val);
    }
    return $dummy->next;
}
`,
    slow: `<?php
function mergeKLists($lists) {
    $heads = $lists;
    $dummy = new ListNode();
    $tail = $dummy;
    while (true) {
        $best = -1;
        for ($i = 0; $i < count($heads); $i++) {
            if ($heads[$i] && ($best === -1 || $heads[$i]->val < $heads[$best]->val)) $best = $i;
        }
        if ($best === -1) return $dummy->next;
        $tail->next = $heads[$best];
        $tail = $heads[$best];
        $heads[$best] = $heads[$best]->next;
    }
}
`,
  },
}
