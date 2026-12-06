// Binary Search Tree (BST)
// Time Complexity: O(log n) average (balanced tree), O(n) worst case (skewed tree)

class Node {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
    }
}

function insert(root, value) {
    if (root === null) {
        root = new Node(value);
    } else if (value < root.value) {
        root.left = insert(root.left, value);
    } else if (value > root.value) {
        root.right = insert(root.right, value);
    }
    // value === root.value -> duplicate, ignored

    return root;
}

function search(root, target) {
    if (root === null) {
        return false;
    } else if (root.value === target) {
        return true;
    } else if (root.value > target) {
        return search(root.left, target);
    }
    return search(root.right, target);
}

// Left -> Root -> Right. On a valid BST this gives sorted output.
function inorder(root, result = []) {
    if (root !== null) {
        inorder(root.left, result);
        result.push(root.value);
        inorder(root.right, result);
    }
    return result;
}

function height(root) {
    if (root === null) return 0;
    return 1 + Math.max(height(root.left), height(root.right));
}

// ---------------------- TESTING ----------------------

let passed = 0;
let failed = 0;

function assertEqual(actual, expected, name) {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    if (ok) {
        passed++;
        console.log(`PASS: ${name}`);
    } else {
        failed++;
        console.log(`FAIL: ${name}\n      expected: ${JSON.stringify(expected)}\n      actual:   ${JSON.stringify(actual)}`);
    }
}

// The tree starts empty. root is null until the first insert.
let root = null;

// Test 1: empty tree
assertEqual(search(root, 10), false, "search on empty tree returns false");
assertEqual(inorder(root), [], "inorder on empty tree returns []");

// Test 2: build the tree. Values come from this array, via insert().
//          50
//        /    \
//      30      70
//     /  \    /  \
//   20   40  60   80
const values = [50, 30, 70, 20, 40, 60, 80];
for (const v of values) {
    root = insert(root, v);   // must reassign: insert returns the (possibly new) root
}

assertEqual(root.value, 50, "first inserted value becomes root");
assertEqual(root.left.value, 30, "30 goes to left of 50");
assertEqual(root.right.value, 70, "70 goes to right of 50");
assertEqual(root.left.left.value, 20, "20 goes left-left");
assertEqual(root.right.right.value, 80, "80 goes right-right");

// Test 3: search existing values
for (const v of values) {
    assertEqual(search(root, v), true, `search finds ${v}`);
}

// Test 4: search missing values
assertEqual(search(root, 10), false, "search misses 10");
assertEqual(search(root, 55), false, "search misses 55");
assertEqual(search(root, 100), false, "search misses 100");

// Test 5: inorder is sorted
assertEqual(inorder(root), [20, 30, 40, 50, 60, 70, 80], "inorder returns sorted values");

// Test 6: duplicates are ignored
root = insert(root, 50);
root = insert(root, 20);
assertEqual(inorder(root), [20, 30, 40, 50, 60, 70, 80], "duplicates are not inserted");

// Test 7: single node tree
let single = insert(null, 5);
assertEqual(search(single, 5), true, "single node: finds 5");
assertEqual(search(single, 6), false, "single node: misses 6");
assertEqual(height(single), 1, "single node height is 1");

// Test 8: balanced vs skewed height (why O(log n) is not guaranteed)
assertEqual(height(root), 3, "balanced tree height is 3");

let skewed = null;
for (const v of [1, 2, 3, 4, 5, 6, 7]) skewed = insert(skewed, v);
assertEqual(height(skewed), 7, "sorted input creates a skewed tree (height 7 = O(n))");
assertEqual(search(skewed, 7), true, "skewed tree still finds 7, but needs 7 steps");

// Test 9: random data still yields sorted inorder
const random = Array.from({ length: 200 }, () => Math.floor(Math.random() * 1000));
let randRoot = null;
for (const v of random) randRoot = insert(randRoot, v);
const expectedSorted = [...new Set(random)].sort((a, b) => a - b);
assertEqual(inorder(randRoot), expectedSorted, "200 random values: inorder equals sorted unique values");

console.log(`\n${passed} passed, ${failed} failed`);