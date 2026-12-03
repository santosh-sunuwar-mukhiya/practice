const assert = require("assert");

// =====================================================================
// 1. NODE: one "box" in the list
// =====================================================================
// value -> the data stored in this box
// next  -> arrow to the next box. null means "nothing after me" (end of list)
//
//   [1 | next] -> [2 | next] -> [3 | null]
class Node {
    constructor(value) {
        this.value = value;
        this.next = null;
    }
}

// =====================================================================
// 2. ADD TO END, using a tail pointer  (FAST: O(1), no walking)
// =====================================================================
// head = first node (null if list is empty)
// tail = last node  (null if list is empty)
//
// Returns BOTH head and tail, because either can change:
//   - empty list  -> head AND tail both become the new node
//   - otherwise   -> head stays, tail becomes the new node
function addToEndUsingTail(head, tail, value) {
    const node = new Node(value);

    // Case 1: empty list. The new node is the first AND the last node.
    if (head === null) {
        return { head: node, tail: node };
    }

    // Case 2: list has nodes. Old last node points to the new node...
    tail.next = node;
    // ...and the new node is now the last one.
    return { head: head, tail: node };
}

// =====================================================================
// 3. ADD TO END, using only head  (SLOWER: O(n), must walk the list)
// =====================================================================
// You have no tail pointer, so you walk from the first node until
// you find the last one (the node whose next is null).
// Returns the head (it only changes when the list was empty).
function addToEndUsingHead(head, value) {
    const node = new Node(value);

    // Case 1: empty list. The new node becomes the head.
    if (head === null) {
        return node;
    }

    // Case 2: walk to the last node.
    let current = head;
    while (current.next !== null) {
        current = current.next; // move one step forward
    }

    // current is now the last node. Attach the new node after it.
    current.next = node;
    return head;
}

// =====================================================================
// HELPER: turn a linked list into a normal array, so tests are easy
// =====================================================================
function toArray(head) {
    const result = [];
    let current = head;
    while (current !== null) {
        result.push(current.value);
        current = current.next;
    }
    return result;
}

// =====================================================================
// TESTS (no library needed, just Node.js: run with `node linked-list-add-to-end.js`)
// =====================================================================
function test(name, fn) {
    try {
        fn();
        console.log("PASS:", name);
    } catch (err) {
        console.log("FAIL:", name, "->", err.message);
        process.exitCode = 1;
    }
}

// ---- addToEndUsingTail ----
test("tail: adding to an empty list makes head and tail the same node", () => {
    const result = addToEndUsingTail(null, null, 10);
    assert.strictEqual(result.head.value, 10);
    assert.strictEqual(result.head, result.tail);
    assert.strictEqual(result.head.next, null);
});

test("tail: adding to a non-empty list puts the value at the end", () => {
    const first = addToEndUsingTail(null, null, 1);
    const second = addToEndUsingTail(first.head, first.tail, 2);
    assert.deepStrictEqual(toArray(second.head), [1, 2]);
    assert.strictEqual(second.tail.value, 2);
});

test("tail: head never changes, tail always points to the last node", () => {
    let head = null;
    let tail = null;
    let firstNode = null;

    for (const value of [1, 2, 3, 4]) {
        const result = addToEndUsingTail(head, tail, value);
        head = result.head;
        tail = result.tail;
        if (firstNode === null) firstNode = head;
    }

    assert.deepStrictEqual(toArray(head), [1, 2, 3, 4]);
    assert.strictEqual(head, firstNode); // head is still the first node
    assert.strictEqual(tail.value, 4); // tail is the last node
    assert.strictEqual(tail.next, null); // nothing after the tail
});

// ---- addToEndUsingHead ----
test("head: adding to an empty list returns the new node as head", () => {
    const head = addToEndUsingHead(null, 5);
    assert.strictEqual(head.value, 5);
    assert.strictEqual(head.next, null);
});

test("head: adding to a one-node list works", () => {
    let head = addToEndUsingHead(null, 1);
    head = addToEndUsingHead(head, 2);
    assert.deepStrictEqual(toArray(head), [1, 2]);
});

test("head: many adds keep the order and keep the same head", () => {
    let head = null;
    let firstNode = null;

    for (const value of [1, 2, 3, 4]) {
        head = addToEndUsingHead(head, value);
        if (firstNode === null) firstNode = head;
    }

    assert.deepStrictEqual(toArray(head), [1, 2, 3, 4]);
    assert.strictEqual(head, firstNode);
});

// ---- both functions should give the same result ----
test("both approaches build identical lists", () => {
    let headA = null;
    let tailA = null;
    let headB = null;

    for (const value of ["a", "b", "c"]) {
        const result = addToEndUsingTail(headA, tailA, value);
        headA = result.head;
        tailA = result.tail;
        headB = addToEndUsingHead(headB, value);
    }

    assert.deepStrictEqual(toArray(headA), toArray(headB));
});