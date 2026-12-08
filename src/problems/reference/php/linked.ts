import type { PhpReferences } from '../types'

// PHP worked answers for sets/linked.ts. See ../types.ts. The runner provides ListNode and TreeNode.

export const LINKED_PHP: PhpReferences = {
  'reverse-linked-list': {
    php: `<?php
function reverseLinkedList($head) {
    $prev = null;
    $cur = $head;
    while ($cur) {
        $nxt = $cur->next;
        $cur->next = $prev;
        $prev = $cur;
        $cur = $nxt;
    }
    return $prev;
}
`,
  },
  'merge-two-linked': {
    php: `<?php
function mergeTwoLists($list1, $list2) {
    $dummy = new ListNode();
    $tail = $dummy;
    while ($list1 && $list2) {
        if ($list1->val <= $list2->val) {
            $tail->next = $list1;
            $list1 = $list1->next;
        } else {
            $tail->next = $list2;
            $list2 = $list2->next;
        }
        $tail = $tail->next;
    }
    $tail->next = $list1 ?? $list2;
    return $dummy->next;
}
`,
  },
  'linked-list-cycle': {
    php: `<?php
function hasCycle($head) {
    $slow = $head;
    $fast = $head;
    while ($fast && $fast->next) {
        $slow = $slow->next;
        $fast = $fast->next->next;
        if ($slow === $fast) return true;
    }
    return false;
}
`,
  },
  'remove-nth-from-end': {
    php: `<?php
function removeNthFromEnd($head, $n) {
    $dummy = new ListNode(0, $head);
    $front = $dummy;
    $back = $dummy;
    for ($i = 0; $i < $n; $i++) $front = $front->next;
    while ($front->next) {
        $front = $front->next;
        $back = $back->next;
    }
    $back->next = $back->next->next;
    return $dummy->next;
}
`,
  },
  'max-depth': {
    php: `<?php
function maxDepth($root) {
    if ($root === null) return 0;
    return 1 + max(maxDepth($root->left), maxDepth($root->right));
}
`,
  },
  'invert-tree': {
    php: `<?php
function invertTree($root) {
    if ($root === null) return null;
    [$root->left, $root->right] = [$root->right, $root->left];
    invertTree($root->left);
    invertTree($root->right);
    return $root;
}
`,
  },
  'same-tree': {
    php: `<?php
function isSameTree($p, $q) {
    if ($p === null && $q === null) return true;
    if ($p === null || $q === null || $p->val !== $q->val) return false;
    return isSameTree($p->left, $q->left) && isSameTree($p->right, $q->right);
}
`,
  },
  'level-order': {
    php: `<?php
function levelOrder($root) {
    if ($root === null) return [];
    $levels = [];
    $queue = new SplQueue();
    $queue->enqueue($root);
    while (!$queue->isEmpty()) {
        $level = [];
        $size = count($queue);
        for ($i = 0; $i < $size; $i++) {
            $node = $queue->dequeue();
            $level[] = $node->val;
            if ($node->left) $queue->enqueue($node->left);
            if ($node->right) $queue->enqueue($node->right);
        }
        $levels[] = $level;
    }
    return $levels;
}
`,
  },
  'validate-bst': {
    php: `<?php
function valid($node, $low, $high) {
    if ($node === null) return true;
    if ($node->val <= $low || $node->val >= $high) return false;
    return valid($node->left, $low, $node->val) && valid($node->right, $node->val, $high);
}

function isValidBST($root) {
    return valid($root, -INF, INF);
}
`,
    slow: `<?php
function treeMin($node) {
    if ($node === null) return INF;
    return min($node->val, treeMin($node->left), treeMin($node->right));
}

function treeMax($node) {
    if ($node === null) return -INF;
    return max($node->val, treeMax($node->left), treeMax($node->right));
}

function isValidBST($root) {
    if ($root === null) return true;
    if (treeMax($root->left) >= $root->val || treeMin($root->right) <= $root->val) return false;
    return isValidBST($root->left) && isValidBST($root->right);
}
`,
  },
  'lca-bst': {
    php: `<?php
function lowestCommonAncestor($root, $p, $q) {
    $node = $root;
    while ($node) {
        if ($p < $node->val && $q < $node->val) $node = $node->left;
        elseif ($p > $node->val && $q > $node->val) $node = $node->right;
        else return $node->val;
    }
}
`,
  },
}
