import type { PhpReferences } from '../types'

// PHP worked answers for the first set of problems (problems.ts). See ../types.ts.

export const FIRST_PHP: PhpReferences = {
  fizzbuzz: {
    php: `<?php
function fizzBuzz($n) {
    $out = [];
    for ($i = 1; $i <= $n; $i++) {
        if ($i % 15 === 0) $out[] = "FizzBuzz";
        elseif ($i % 3 === 0) $out[] = "Fizz";
        elseif ($i % 5 === 0) $out[] = "Buzz";
        else $out[] = (string) $i;
    }
    return $out;
}
`,
  },
  'find-max': {
    php: `<?php
function findMax($nums) {
    $best = $nums[0];
    foreach ($nums as $n) {
        if ($n > $best) $best = $n;
    }
    return $best;
}
`,
  },
  'running-sum': {
    php: `<?php
function runningSum($nums) {
    $total = 0;
    $out = [];
    foreach ($nums as $n) {
        $total += $n;
        $out[] = $total;
    }
    return $out;
}
`,
  },
  'reverse-list': {
    php: `<?php
function reverseList($nums) {
    $l = 0;
    $r = count($nums) - 1;
    while ($l < $r) {
        [$nums[$l], $nums[$r]] = [$nums[$r], $nums[$l]];
        $l++;
        $r--;
    }
    return $nums;
}
`,
  },
  'two-sum': {
    php: `<?php
function twoSum($nums, $target) {
    $seen = [];
    foreach ($nums as $i => $num) {
        if (isset($seen[$target - $num])) return [$seen[$target - $num], $i];
        $seen[$num] = $i;
    }
}
`,
    slow: `<?php
function twoSum($nums, $target) {
    for ($i = 0; $i < count($nums); $i++) {
        for ($j = $i + 1; $j < count($nums); $j++) {
            if ($nums[$i] + $nums[$j] === $target) return [$i, $j];
        }
    }
}
`,
  },
  'valid-anagram': {
    php: `<?php
function isAnagram($s, $t) {
    if (strlen($s) !== strlen($t)) return false;
    $counts = [];
    foreach (str_split($s) as $ch) $counts[$ch] = ($counts[$ch] ?? 0) + 1;
    foreach (str_split($t) as $ch) {
        if (empty($counts[$ch])) return false;
        $counts[$ch]--;
    }
    return true;
}
`,
  },
  'valid-parentheses': {
    php: `<?php
function isValid($s) {
    $pairs = [")" => "(", "]" => "[", "}" => "{"];
    $stack = [];
    foreach (str_split($s) as $ch) {
        if (isset($pairs[$ch])) {
            if (array_pop($stack) !== $pairs[$ch]) return false;
        } else {
            $stack[] = $ch;
        }
    }
    return count($stack) === 0;
}
`,
  },
  'best-time-stock': {
    php: `<?php
function maxProfit($prices) {
    $lowest = $prices[0];
    $profit = 0;
    foreach ($prices as $p) {
        $lowest = min($lowest, $p);
        $profit = max($profit, $p - $lowest);
    }
    return $profit;
}
`,
    slow: `<?php
function maxProfit($prices) {
    $best = 0;
    for ($buy = 0; $buy < count($prices); $buy++) {
        for ($sell = $buy + 1; $sell < count($prices); $sell++) {
            $best = max($best, $prices[$sell] - $prices[$buy]);
        }
    }
    return $best;
}
`,
  },
  'move-zeroes': {
    php: `<?php
function moveZeroes($nums) {
    $slow = 0;
    for ($fast = 0; $fast < count($nums); $fast++) {
        if ($nums[$fast] !== 0) {
            [$nums[$slow], $nums[$fast]] = [$nums[$fast], $nums[$slow]];
            $slow++;
        }
    }
    return $nums;
}
`,
    slow: `<?php
function moveZeroes($nums) {
    $end = count($nums);
    $i = 0;
    while ($i < $end) {
        if ($nums[$i] === 0) {
            for ($j = $i; $j < count($nums) - 1; $j++) $nums[$j] = $nums[$j + 1];
            $nums[count($nums) - 1] = 0;
            $end--;
        } else {
            $i++;
        }
    }
    return $nums;
}
`,
  },
  'binary-search': {
    php: `<?php
function search($nums, $target) {
    $lo = 0;
    $hi = count($nums) - 1;
    while ($lo <= $hi) {
        $mid = intdiv($lo + $hi, 2);
        if ($nums[$mid] === $target) return $mid;
        if ($nums[$mid] < $target) $lo = $mid + 1;
        else $hi = $mid - 1;
    }
    return -1;
}
`,
    slow: `<?php
function search($nums, $target) {
    for ($i = 0; $i < count($nums); $i++) {
        if ($nums[$i] === $target) return $i;
    }
    return -1;
}
`,
  },
  'merge-sorted': {
    php: `<?php
function merge($a, $b) {
    $i = 0;
    $j = 0;
    $out = [];
    while ($i < count($a) && $j < count($b)) {
        if ($a[$i] <= $b[$j]) $out[] = $a[$i++];
        else $out[] = $b[$j++];
    }
    return array_merge($out, array_slice($a, $i), array_slice($b, $j));
}
`,
  },
  'climbing-stairs': {
    php: `<?php
function climbStairs($n) {
    $ways = [1, 1];
    for ($i = 2; $i <= $n; $i++) $ways[] = $ways[$i - 1] + $ways[$i - 2];
    return $ways[$n];
}
`,
    slow: `<?php
function climbStairs($n) {
    if ($n <= 1) return 1;
    return climbStairs($n - 1) + climbStairs($n - 2);
}
`,
  },
  'max-subarray': {
    php: `<?php
function maxSubArray($nums) {
    $current = $nums[0];
    $best = $nums[0];
    foreach (array_slice($nums, 1) as $n) {
        $current = max($n, $current + $n);
        $best = max($best, $current);
    }
    return $best;
}
`,
    slow: `<?php
function maxSubArray($nums) {
    $best = $nums[0];
    for ($start = 0; $start < count($nums); $start++) {
        $total = 0;
        for ($end = $start; $end < count($nums); $end++) {
            $total += $nums[$end];
            $best = max($best, $total);
        }
    }
    return $best;
}
`,
  },
  'longest-substring': {
    php: `<?php
function lengthOfLongestSubstring($s) {
    $last = [];
    $left = 0;
    $best = 0;
    for ($right = 0; $right < strlen($s); $right++) {
        $ch = $s[$right];
        if (isset($last[$ch]) && $last[$ch] >= $left) $left = $last[$ch] + 1;
        $last[$ch] = $right;
        $best = max($best, $right - $left + 1);
    }
    return $best;
}
`,
    slow: `<?php
function lengthOfLongestSubstring($s) {
    $best = 0;
    for ($start = 0; $start < strlen($s); $start++) {
        $seen = [];
        for ($end = $start; $end < strlen($s); $end++) {
            if (isset($seen[$s[$end]])) break;
            $seen[$s[$end]] = true;
        }
        $best = max($best, count($seen));
    }
    return $best;
}
`,
  },
  'group-anagrams': {
    php: `<?php
function groupAnagrams($strs) {
    $groups = [];
    foreach ($strs as $word) {
        $letters = str_split($word);
        sort($letters);
        $groups[implode("", $letters)][] = $word;
    }
    return array_values($groups);
}
`,
    slow: `<?php
function groupAnagrams($strs) {
    $groups = [];
    $key = function ($w) {
        $letters = str_split($w);
        sort($letters);
        return implode("", $letters);
    };
    foreach ($strs as $word) {
        $found = false;
        foreach ($groups as $g => $group) {
            if ($key($group[0]) === $key($word)) {
                $groups[$g][] = $word;
                $found = true;
                break;
            }
        }
        if (!$found) $groups[] = [$word];
    }
    return $groups;
}
`,
  },
}
