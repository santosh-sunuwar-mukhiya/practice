// Binary Search Tree: smaller values go left, larger values go right.

class BST {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
    }
}

// INSERT: go left if smaller, right if larger,
// until you reach an empty spot. Put the new node there.
function insert(root, value) {
    if (root === null) return new BST(value);

    if (value < root.value) root.left = insert(root.left, value);
    else if (value > root.value) root.right = insert(root.right, value);

    return root; // duplicates are ignored
}

// SEARCH: compare, then follow only one side.
// Reaching null means the value is not in the tree.
function search(root, target) {
    if (root === null) return false;
    if (target === root.value) return true;

    if (target < root.value) return search(root.left, target);
    return search(root.right, target);
}

// DELETE: find the node, then:
//  - no child or one child: replace the node with its child (or null)
//  - two children: copy the smallest value of the right side here,
//    then delete that value from the right side
function remove(root, value) {
    if (root === null) return null;

    if (value < root.value) {
        root.left = remove(root.left, value);
    } else if (value > root.value) {
        root.right = remove(root.right, value);
    } else {
        if (root.left === null) return root.right;
        if (root.right === null) return root.left;

        let smallest = root.right;
        while (smallest.left !== null) smallest = smallest.left;

        root.value = smallest.value;
        root.right = remove(root.right, smallest.value);
    }
    return root;
}

// Left -> Root -> Right (sorted)
function inorder(root) {
    if (root === null) return [];
    return [...inorder(root.left), root.value, ...inorder(root.right)];
}

// Root -> Left -> Right
function preorder(root) {
    if (root === null) return [];
    return [root.value, ...preorder(root.left), ...preorder(root.right)];
}

// Left -> Right -> Root
function postorder(root) {
    if (root === null) return [];
    return [...postorder(root.left), ...postorder(root.right), root.value];
}

// HEIGHT: number of nodes on the longest path from root to leaf
function height(root) {
    if (root === null) return 0;
    return 1 + Math.max(height(root.left), height(root.right));
}

// ---------- TRY IT ----------
let root = null;
for (const value of [50, 30, 70, 20, 40, 60, 80]) {
    root = insert(root, value);
}

console.log("inorder:  ", inorder(root).join(" "));   // 20 30 40 50 60 70 80
console.log("preorder: ", preorder(root).join(" "));  // 50 30 20 40 70 60 80
console.log("postorder:", postorder(root).join(" ")); // 20 40 30 60 80 70 50
console.log("height:   ", height(root));              // 3
console.log("search 40:", search(root, 40));          // true
console.log("search 55:", search(root, 55));          // false

root = remove(root, 50);
console.log("after removing 50:", inorder(root).join(" ")); // 20 30 40 60 70 80