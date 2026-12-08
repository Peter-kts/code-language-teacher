import type { PhpReferences } from '../types'

// PHP worked answers for sets/patterns.ts. See ../types.ts.

export const PATTERNS_PHP: PhpReferences = {
  'contains-duplicate': {
    php: `<?php
function containsDuplicate($nums) {
    $seen = [];
    foreach ($nums as $n) {
        if (isset($seen[$n])) return true;
        $seen[$n] = true;
    }
    return false;
}
`,
    slow: `<?php
function containsDuplicate($nums) {
    for ($i = 0; $i < count($nums); $i++) {
        for ($j = $i + 1; $j < count($nums); $j++) {
            if ($nums[$i] === $nums[$j]) return true;
        }
    }
    return false;
}
`,
  },
  'product-except-self': {
    php: `<?php
function productExceptSelf($nums) {
    $answer = array_fill(0, count($nums), 1);
    $left = 1;
    for ($i = 0; $i < count($nums); $i++) {
        $answer[$i] = $left;
        $left *= $nums[$i];
    }
    $right = 1;
    for ($i = count($nums) - 1; $i >= 0; $i--) {
        $answer[$i] *= $right;
        $right *= $nums[$i];
    }
    return $answer;
}
`,
    slow: `<?php
function productExceptSelf($nums) {
    $answer = [];
    for ($i = 0; $i < count($nums); $i++) {
        $product = 1;
        for ($j = 0; $j < count($nums); $j++) {
            if ($j !== $i) $product *= $nums[$j];
        }
        $answer[] = $product;
    }
    return $answer;
}
`,
  },
  'container-water': {
    php: `<?php
function maxArea($height) {
    $left = 0;
    $right = count($height) - 1;
    $best = 0;
    while ($left < $right) {
        $water = ($right - $left) * min($height[$left], $height[$right]);
        $best = max($best, $water);
        if ($height[$left] < $height[$right]) $left++;
        else $right--;
    }
    return $best;
}
`,
    slow: `<?php
function maxArea($height) {
    $best = 0;
    for ($i = 0; $i < count($height); $i++) {
        for ($j = $i + 1; $j < count($height); $j++) {
            $best = max($best, ($j - $i) * min($height[$i], $height[$j]));
        }
    }
    return $best;
}
`,
  },
  'three-sum': {
    php: `<?php
function threeSum($nums) {
    sort($nums);
    $out = [];
    for ($i = 0; $i < count($nums); $i++) {
        if ($i > 0 && $nums[$i] === $nums[$i - 1]) continue;
        $left = $i + 1;
        $right = count($nums) - 1;
        while ($left < $right) {
            $total = $nums[$i] + $nums[$left] + $nums[$right];
            if ($total < 0) $left++;
            elseif ($total > 0) $right--;
            else {
                $out[] = [$nums[$i], $nums[$left], $nums[$right]];
                $left++;
                while ($left < $right && $nums[$left] === $nums[$left - 1]) $left++;
            }
        }
    }
    return $out;
}
`,
    slow: `<?php
function threeSum($nums) {
    $found = [];
    $n = count($nums);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            for ($k = $j + 1; $k < $n; $k++) {
                if ($nums[$i] + $nums[$j] + $nums[$k] === 0) {
                    $triplet = [$nums[$i], $nums[$j], $nums[$k]];
                    sort($triplet);
                    $found[implode(",", $triplet)] = $triplet;
                }
            }
        }
    }
    return array_values($found);
}
`,
  },
  'min-subarray-sum': {
    php: `<?php
function minSubArrayLen($target, $nums) {
    $best = INF;
    $total = 0;
    $left = 0;
    for ($right = 0; $right < count($nums); $right++) {
        $total += $nums[$right];
        while ($total >= $target) {
            $best = min($best, $right - $left + 1);
            $total -= $nums[$left];
            $left++;
        }
    }
    return $best === INF ? 0 : $best;
}
`,
    slow: `<?php
function minSubArrayLen($target, $nums) {
    $best = 0;
    for ($start = 0; $start < count($nums); $start++) {
        $total = 0;
        for ($end = $start; $end < count($nums); $end++) {
            $total += $nums[$end];
            if ($total >= $target) {
                if ($best === 0 || $end - $start + 1 < $best) $best = $end - $start + 1;
                break;
            }
        }
    }
    return $best;
}
`,
  },
  'char-replacement': {
    php: `<?php
function characterReplacement($s, $k) {
    $counts = [];
    $left = 0;
    $most = 0;
    $best = 0;
    for ($right = 0; $right < strlen($s); $right++) {
        $ch = $s[$right];
        $counts[$ch] = ($counts[$ch] ?? 0) + 1;
        $most = max($most, $counts[$ch]);
        while ($right - $left + 1 - $most > $k) {
            $counts[$s[$left]]--;
            $left++;
        }
        $best = max($best, $right - $left + 1);
    }
    return $best;
}
`,
    slow: `<?php
function characterReplacement($s, $k) {
    $best = 0;
    for ($start = 0; $start < strlen($s); $start++) {
        $counts = [];
        $most = 0;
        for ($end = $start; $end < strlen($s); $end++) {
            $counts[$s[$end]] = ($counts[$s[$end]] ?? 0) + 1;
            $most = max($most, $counts[$s[$end]]);
            if ($end - $start + 1 - $most > $k) break;
            $best = max($best, $end - $start + 1);
        }
    }
    return $best;
}
`,
  },
  'daily-temperatures': {
    php: `<?php
function dailyTemperatures($temperatures) {
    $answer = array_fill(0, count($temperatures), 0);
    $stack = [];
    for ($i = 0; $i < count($temperatures); $i++) {
        while ($stack && $temperatures[end($stack)] < $temperatures[$i]) {
            $j = array_pop($stack);
            $answer[$j] = $i - $j;
        }
        $stack[] = $i;
    }
    return $answer;
}
`,
    slow: `<?php
function dailyTemperatures($temperatures) {
    $answer = array_fill(0, count($temperatures), 0);
    for ($i = 0; $i < count($temperatures); $i++) {
        for ($j = $i + 1; $j < count($temperatures); $j++) {
            if ($temperatures[$j] > $temperatures[$i]) {
                $answer[$i] = $j - $i;
                break;
            }
        }
    }
    return $answer;
}
`,
  },
  'search-rotated': {
    php: `<?php
function searchRotated($nums, $target) {
    $lo = 0;
    $hi = count($nums) - 1;
    while ($lo <= $hi) {
        $mid = intdiv($lo + $hi, 2);
        if ($nums[$mid] === $target) return $mid;
        if ($nums[$lo] <= $nums[$mid]) {
            if ($nums[$lo] <= $target && $target < $nums[$mid]) $hi = $mid - 1;
            else $lo = $mid + 1;
        } else {
            if ($nums[$mid] < $target && $target <= $nums[$hi]) $lo = $mid + 1;
            else $hi = $mid - 1;
        }
    }
    return -1;
}
`,
    slow: `<?php
function searchRotated($nums, $target) {
    for ($i = 0; $i < count($nums); $i++) {
        if ($nums[$i] === $target) return $i;
    }
    return -1;
}
`,
  },
  'merge-intervals': {
    php: `<?php
function mergeIntervals($intervals) {
    sort($intervals);
    $merged = [];
    foreach ($intervals as [$start, $end]) {
        $last = count($merged) - 1;
        if ($last >= 0 && $start <= $merged[$last][1]) $merged[$last][1] = max($merged[$last][1], $end);
        else $merged[] = [$start, $end];
    }
    return $merged;
}
`,
  },
  'insert-interval': {
    php: `<?php
function insertInterval($intervals, $newInterval) {
    $out = [];
    [$start, $end] = $newInterval;
    $i = 0;
    while ($i < count($intervals) && $intervals[$i][1] < $start) {
        $out[] = $intervals[$i];
        $i++;
    }
    while ($i < count($intervals) && $intervals[$i][0] <= $end) {
        $start = min($start, $intervals[$i][0]);
        $end = max($end, $intervals[$i][1]);
        $i++;
    }
    $out[] = [$start, $end];
    while ($i < count($intervals)) {
        $out[] = $intervals[$i];
        $i++;
    }
    return $out;
}
`,
  },
  'house-robber': {
    php: `<?php
function rob($nums) {
    $twoBack = 0;
    $oneBack = 0;
    foreach ($nums as $n) {
        $best = max($oneBack, $twoBack + $n);
        $twoBack = $oneBack;
        $oneBack = $best;
    }
    return $oneBack;
}
`,
    slow: `<?php
function rob($nums) {
    $best = function ($i) use (&$best, $nums) {
        if ($i >= count($nums)) return 0;
        return max($best($i + 1), $nums[$i] + $best($i + 2));
    };
    return $best(0);
}
`,
  },
  'coin-change': {
    php: `<?php
function coinChange($coins, $amount) {
    $best = array_fill(0, $amount + 1, INF);
    $best[0] = 0;
    for ($a = 1; $a <= $amount; $a++) {
        foreach ($coins as $c) {
            if ($c <= $a) $best[$a] = min($best[$a], $best[$a - $c] + 1);
        }
    }
    return $best[$amount] === INF ? -1 : $best[$amount];
}
`,
    slow: `<?php
function coinChange($coins, $amount) {
    $fewest = function ($a) use (&$fewest, $coins) {
        if ($a === 0) return 0;
        $best = -1;
        foreach ($coins as $c) {
            if ($c <= $a) {
                $rest = $fewest($a - $c);
                if ($rest !== -1 && ($best === -1 || $rest + 1 < $best)) $best = $rest + 1;
            }
        }
        return $best;
    };
    return $fewest($amount);
}
`,
  },
}
