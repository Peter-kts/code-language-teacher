import type { PhpReferences } from '../types'

// PHP worked answers for sets/algorithms.ts. See ../types.ts.

/** Insertion sort under another name: the slow answer for merge sort and quicksort. */
const INSERTION = (name: string) => `<?php
function ${name}($nums) {
    for ($i = 1; $i < count($nums); $i++) {
        $j = $i;
        while ($j > 0 && $nums[$j - 1] > $nums[$j]) {
            [$nums[$j - 1], $nums[$j]] = [$nums[$j], $nums[$j - 1]];
            $j--;
        }
    }
    return $nums;
}
`

export const ALGORITHMS_PHP: PhpReferences = {
  'bubble-sort': {
    php: `<?php
function bubbleSort($nums) {
    for ($end = count($nums) - 1; $end > 0; $end--) {
        $swapped = false;
        for ($i = 0; $i < $end; $i++) {
            if ($nums[$i] > $nums[$i + 1]) {
                [$nums[$i], $nums[$i + 1]] = [$nums[$i + 1], $nums[$i]];
                $swapped = true;
            }
        }
        if (!$swapped) break;
    }
    return $nums;
}
`,
  },
  'selection-sort': {
    php: `<?php
function selectionSort($nums) {
    for ($i = 0; $i < count($nums); $i++) {
        $smallest = $i;
        for ($j = $i + 1; $j < count($nums); $j++) {
            if ($nums[$j] < $nums[$smallest]) $smallest = $j;
        }
        [$nums[$i], $nums[$smallest]] = [$nums[$smallest], $nums[$i]];
    }
    return $nums;
}
`,
  },
  'insertion-sort': { php: INSERTION('insertionSort') },
  'merge-sort': {
    php: `<?php
function mergeSort($nums) {
    if (count($nums) <= 1) return $nums;
    $mid = intdiv(count($nums), 2);
    $left = mergeSort(array_slice($nums, 0, $mid));
    $right = mergeSort(array_slice($nums, $mid));
    $out = [];
    $i = 0;
    $j = 0;
    while ($i < count($left) && $j < count($right)) {
        if ($left[$i] <= $right[$j]) $out[] = $left[$i++];
        else $out[] = $right[$j++];
    }
    return array_merge($out, array_slice($left, $i), array_slice($right, $j));
}
`,
    slow: INSERTION('mergeSort'),
  },
  'quick-sort': {
    php: `<?php
function quickSort($nums) {
    if (count($nums) <= 1) return $nums;
    $pivot = $nums[intdiv(count($nums), 2)];
    $less = [];
    $equal = [];
    $greater = [];
    foreach ($nums as $n) {
        if ($n < $pivot) $less[] = $n;
        elseif ($n === $pivot) $equal[] = $n;
        else $greater[] = $n;
    }
    return array_merge(quickSort($less), $equal, quickSort($greater));
}
`,
    slow: INSERTION('quickSort'),
  },
  'sort-colors': {
    php: `<?php
function sortColors($nums) {
    $low = 0;
    $mid = 0;
    $high = count($nums) - 1;
    while ($mid <= $high) {
        if ($nums[$mid] === 0) {
            [$nums[$low], $nums[$mid]] = [$nums[$mid], $nums[$low]];
            $low++;
            $mid++;
        } elseif ($nums[$mid] === 1) {
            $mid++;
        } else {
            [$nums[$mid], $nums[$high]] = [$nums[$high], $nums[$mid]];
            $high--;
        }
    }
    return $nums;
}
`,
    slow: `<?php
function sortColors($nums) {
    for ($end = count($nums) - 1; $end > 0; $end--) {
        for ($i = 0; $i < $end; $i++) {
            if ($nums[$i] > $nums[$i + 1]) [$nums[$i], $nums[$i + 1]] = [$nums[$i + 1], $nums[$i]];
        }
    }
    return $nums;
}
`,
  },
  'search-insert': {
    php: `<?php
function searchInsert($nums, $target) {
    $lo = 0;
    $hi = count($nums);
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi, 2);
        if ($nums[$mid] < $target) $lo = $mid + 1;
        else $hi = $mid;
    }
    return $lo;
}
`,
    slow: `<?php
function searchInsert($nums, $target) {
    for ($i = 0; $i < count($nums); $i++) {
        if ($nums[$i] >= $target) return $i;
    }
    return count($nums);
}
`,
  },
  'search-range': {
    php: `<?php
function searchRange($nums, $target) {
    $firstAtLeast = function ($x) use ($nums) {
        $lo = 0;
        $hi = count($nums);
        while ($lo < $hi) {
            $mid = intdiv($lo + $hi, 2);
            if ($nums[$mid] < $x) $lo = $mid + 1;
            else $hi = $mid;
        }
        return $lo;
    };
    $first = $firstAtLeast($target);
    if ($first === count($nums) || $nums[$first] !== $target) return [-1, -1];
    return [$first, $firstAtLeast($target + 1) - 1];
}
`,
    slow: `<?php
function searchRange($nums, $target) {
    $first = -1;
    $last = -1;
    for ($i = 0; $i < count($nums); $i++) {
        if ($nums[$i] === $target) {
            if ($first === -1) $first = $i;
            $last = $i;
        }
    }
    return [$first, $last];
}
`,
  },
  'find-min-rotated': {
    php: `<?php
function findMin($nums) {
    $lo = 0;
    $hi = count($nums) - 1;
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi, 2);
        if ($nums[$mid] > $nums[$hi]) $lo = $mid + 1;
        else $hi = $mid;
    }
    return $nums[$lo];
}
`,
    slow: `<?php
function findMin($nums) {
    $smallest = $nums[0];
    foreach ($nums as $n) {
        if ($n < $smallest) $smallest = $n;
    }
    return $smallest;
}
`,
  },
  'koko-bananas': {
    php: `<?php
function minEatingSpeed($piles, $h) {
    $lo = 1;
    $hi = max($piles);
    while ($lo < $hi) {
        $k = intdiv($lo + $hi, 2);
        $hours = 0;
        foreach ($piles as $p) $hours += intdiv($p + $k - 1, $k);
        if ($hours <= $h) $hi = $k;
        else $lo = $k + 1;
    }
    return $lo;
}
`,
    slow: `<?php
function minEatingSpeed($piles, $h) {
    for ($k = 1; ; $k++) {
        $hours = 0;
        foreach ($piles as $p) $hours += intdiv($p + $k - 1, $k);
        if ($hours <= $h) return $k;
    }
}
`,
  },
  'min-cost-stairs': {
    php: `<?php
function minCostClimbingStairs($cost) {
    $best = [0, 0];
    for ($i = 2; $i <= count($cost); $i++) {
        $best[] = min($best[$i - 1] + $cost[$i - 1], $best[$i - 2] + $cost[$i - 2]);
    }
    return $best[count($cost)];
}
`,
    slow: `<?php
function minCostClimbingStairs($cost) {
    $reach = function ($i) use (&$reach, $cost) {
        if ($i <= 1) return 0;
        return min($reach($i - 1) + $cost[$i - 1], $reach($i - 2) + $cost[$i - 2]);
    };
    return $reach(count($cost));
}
`,
  },
  'longest-increasing-subsequence': {
    php: `<?php
function lengthOfLIS($nums) {
    $best = array_fill(0, count($nums), 1);
    for ($i = 0; $i < count($nums); $i++) {
        for ($j = 0; $j < $i; $j++) {
            if ($nums[$j] < $nums[$i]) $best[$i] = max($best[$i], $best[$j] + 1);
        }
    }
    return $best ? max($best) : 0;
}
`,
    slow: `<?php
function lengthOfLIS($nums) {
    $longest = function ($i, $last) use (&$longest, $nums) {
        if ($i === count($nums)) return 0;
        $skip = $longest($i + 1, $last);
        if ($nums[$i] > $last) return max($skip, 1 + $longest($i + 1, $nums[$i]));
        return $skip;
    };
    return $longest(0, -INF);
}
`,
  },
  'word-break': {
    php: `<?php
function wordBreak($s, $wordDict) {
    $words = array_flip($wordDict);
    $ok = array_fill(0, strlen($s) + 1, false);
    $ok[0] = true;
    for ($i = 1; $i <= strlen($s); $i++) {
        for ($j = 0; $j < $i; $j++) {
            if ($ok[$j] && isset($words[substr($s, $j, $i - $j)])) {
                $ok[$i] = true;
                break;
            }
        }
    }
    return $ok[strlen($s)];
}
`,
    slow: `<?php
function wordBreak($s, $wordDict) {
    if ($s === '') return true;
    foreach ($wordDict as $w) {
        if (str_starts_with($s, $w) && wordBreak(substr($s, strlen($w)), $wordDict)) return true;
    }
    return false;
}
`,
  },
  'partition-equal-subset': {
    php: `<?php
function canPartition($nums) {
    $total = array_sum($nums);
    if ($total % 2 === 1) return false;
    $half = intdiv($total, 2);
    $can = array_fill(0, $half + 1, false);
    $can[0] = true;
    foreach ($nums as $n) {
        for ($s = $half; $s >= $n; $s--) {
            if ($can[$s - $n]) $can[$s] = true;
        }
    }
    return $can[$half];
}
`,
    slow: `<?php
function canPartition($nums) {
    $total = array_sum($nums);
    if ($total % 2 === 1) return false;
    $pick = function ($i, $left) use (&$pick, $nums) {
        if ($left === 0) return true;
        if ($i === count($nums) || $left < 0) return false;
        return $pick($i + 1, $left - $nums[$i]) || $pick($i + 1, $left);
    };
    return $pick(0, intdiv($total, 2));
}
`,
  },
}
