import type { PhpReferences } from '../types'

// PHP worked answers for sets/graphs.ts. See ../types.ts. PHP copies an array when it is
// changed, so the recursive helpers take the grid by reference (use (&$grid)) to change it in place.

export const GRAPHS_PHP: PhpReferences = {
  'flood-fill': {
    php: `<?php
function floodFill($image, $sr, $sc, $color) {
    $start = $image[$sr][$sc];
    if ($start === $color) return $image;

    $fill = function ($r, $c) use (&$fill, &$image, $start, $color) {
        if ($r < 0 || $r >= count($image) || $c < 0 || $c >= count($image[0])) return;
        if ($image[$r][$c] !== $start) return;
        $image[$r][$c] = $color;
        $fill($r + 1, $c);
        $fill($r - 1, $c);
        $fill($r, $c + 1);
        $fill($r, $c - 1);
    };

    $fill($sr, $sc);
    return $image;
}
`,
  },
  'number-of-islands': {
    php: `<?php
function numIslands($grid) {
    $rows = count($grid);
    $cols = count($grid[0]);

    $sink = function ($r, $c) use (&$sink, &$grid, $rows, $cols) {
        if ($r < 0 || $r >= $rows || $c < 0 || $c >= $cols || $grid[$r][$c] !== "1") return;
        $grid[$r][$c] = "0";
        $sink($r + 1, $c);
        $sink($r - 1, $c);
        $sink($r, $c + 1);
        $sink($r, $c - 1);
    };

    $count = 0;
    for ($r = 0; $r < $rows; $r++) {
        for ($c = 0; $c < $cols; $c++) {
            if ($grid[$r][$c] === "1") {
                $count++;
                $sink($r, $c);
            }
        }
    }
    return $count;
}
`,
    slow: `<?php
function numIslands($grid) {
    $rows = count($grid);
    $cols = count($grid[0]);

    $sink = function ($r, $c) use (&$sink, &$grid, $rows, $cols) {
        if ($r < 0 || $r >= $rows || $c < 0 || $c >= $cols || $grid[$r][$c] !== "1") return;
        $grid[$r][$c] = "0";
        $sink($r + 1, $c);
        $sink($r - 1, $c);
        $sink($r, $c + 1);
        $sink($r, $c - 1);
    };

    $findLand = function () use (&$grid, $rows, $cols) {
        for ($r = 0; $r < $rows; $r++) {
            for ($c = 0; $c < $cols; $c++) {
                if ($grid[$r][$c] === "1") return [$r, $c];
            }
        }
        return null;
    };

    $count = 0;
    $land = $findLand();
    while ($land !== null) {
        $count++;
        $sink($land[0], $land[1]);
        $land = $findLand();
    }
    return $count;
}
`,
  },
  'rotting-oranges': {
    php: `<?php
function orangesRotting($grid) {
    $rows = count($grid);
    $cols = count($grid[0]);
    $queue = [];
    $fresh = 0;
    for ($r = 0; $r < $rows; $r++) {
        for ($c = 0; $c < $cols; $c++) {
            if ($grid[$r][$c] === 2) $queue[] = [$r, $c];
            elseif ($grid[$r][$c] === 1) $fresh++;
        }
    }

    $minutes = 0;
    while (count($queue) > 0 && $fresh > 0) {
        $next = [];
        foreach ($queue as [$r, $c]) {
            foreach ([[$r + 1, $c], [$r - 1, $c], [$r, $c + 1], [$r, $c - 1]] as [$nr, $nc]) {
                if ($nr >= 0 && $nr < $rows && $nc >= 0 && $nc < $cols && $grid[$nr][$nc] === 1) {
                    $grid[$nr][$nc] = 2;
                    $fresh--;
                    $next[] = [$nr, $nc];
                }
            }
        }
        $queue = $next;
        $minutes++;
    }
    return $fresh === 0 ? $minutes : -1;
}
`,
  },
  'course-schedule': {
    php: `<?php
function canFinish($numCourses, $prerequisites) {
    $neededBy = array_fill(0, $numCourses, []);
    $waiting = array_fill(0, $numCourses, 0);
    foreach ($prerequisites as [$a, $b]) {
        $neededBy[$b][] = $a;
        $waiting[$a]++;
    }

    $queue = [];
    for ($c = 0; $c < $numCourses; $c++) {
        if ($waiting[$c] === 0) $queue[] = $c;
    }
    $head = 0;
    while ($head < count($queue)) {
        $course = $queue[$head++];
        foreach ($neededBy[$course] as $later) {
            $waiting[$later]--;
            if ($waiting[$later] === 0) $queue[] = $later;
        }
    }
    return count($queue) === $numCourses;
}
`,
    slow: `<?php
function canFinish($numCourses, $prerequisites) {
    $taken = [];
    while (count($taken) < $numCourses) {
        $blocked = [];
        foreach ($prerequisites as [$a, $b]) {
            if (!isset($taken[$b])) $blocked[$a] = true;
        }
        $tookOne = false;
        for ($c = 0; $c < $numCourses; $c++) {
            if (!isset($taken[$c]) && !isset($blocked[$c])) {
                $taken[$c] = true;
                $tookOne = true;
            }
        }
        if (!$tookOne) return false;
    }
    return true;
}
`,
  },
  subsets: {
    php: `<?php
function subsets($nums) {
    $out = [];
    $current = [];

    $choose = function ($i) use (&$choose, &$out, &$current, $nums) {
        if ($i === count($nums)) {
            $out[] = $current;
            return;
        }
        $choose($i + 1);
        $current[] = $nums[$i];
        $choose($i + 1);
        array_pop($current);
    };

    $choose(0);
    return $out;
}
`,
  },
  permutations: {
    php: `<?php
function permute($nums) {
    $out = [];
    $current = [];
    $used = [];

    $build = function () use (&$build, &$out, &$current, &$used, $nums) {
        if (count($current) === count($nums)) {
            $out[] = $current;
            return;
        }
        foreach ($nums as $n) {
            if (isset($used[$n])) continue;
            $current[] = $n;
            $used[$n] = true;
            $build();
            array_pop($current);
            unset($used[$n]);
        }
    };

    $build();
    return $out;
}
`,
  },
  'combination-sum': {
    php: `<?php
function combinationSum($candidates, $target) {
    sort($candidates);
    $out = [];
    $current = [];

    $build = function ($start, $left) use (&$build, &$out, &$current, $candidates) {
        if ($left === 0) {
            $out[] = $current;
            return;
        }
        for ($i = $start; $i < count($candidates); $i++) {
            if ($candidates[$i] > $left) break;
            $current[] = $candidates[$i];
            $build($i, $left - $candidates[$i]);
            array_pop($current);
        }
    };

    $build(0, $target);
    return $out;
}
`,
  },
}
