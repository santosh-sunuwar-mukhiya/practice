class Stack {
    constructor() {
        this.stack = [];
    }

    push(element) {
        // Push the element to the top/end of the stack.
        this.stack.push(element);
    }

    pop() {
        // Remove the top element from the end of stack and return it.
        if (this.isEmpty()) {
            throw new Error("Stack is empty.");
        }
        return this.stack.pop();
    }

    peek() {
        // Return the top element from the stack without removing it.
        if (this.isEmpty()) {
            throw new Error("Stack is empty.");
        }
        return this.stack[this.stack.length - 1];
    }

    size() {
        // Return the size of the stack.
        return this.stack.length;
    }

    isEmpty() {
        // Return whether the stack is empty or not.
        return this.stack.length === 0;
    }
}

/* ------------------------------------------------------------------
 * Minimal test harness (replaces vitest): describe, test, beforeEach, expect
 * ------------------------------------------------------------------ */
let passed = 0;
let failed = 0;
let beforeEachHooks = [];

function describe(name, fn) {
    console.log(`\n${name}`);
    beforeEachHooks = []; // hooks are scoped to the current describe block
    fn();
}

function beforeEach(fn) {
    beforeEachHooks.push(fn);
}

function test(name, fn) {
    try {
        beforeEachHooks.forEach((hook) => hook());
        fn();
        passed++;
        console.log(`  ✓ ${name}`);
    } catch (err) {
        failed++;
        console.log(`  ✗ ${name}\n      ${err.message}`);
    }
}

function expect(actual) {
    return {
        toBe(expected) {
            if (!Object.is(actual, expected)) {
                throw new Error(`Expected ${String(expected)}, received ${String(actual)}`);
            }
        },
        toBeTruthy() {
            if (!actual) {
                throw new Error(`Expected a truthy value, received ${String(actual)}`);
            }
        },
        toBeFalsy() {
            if (actual) {
                throw new Error(`Expected a falsy value, received ${String(actual)}`);
            }
        },
        toThrowError(expectedMessage) {
            let thrown = null;
            try {
                actual();
            } catch (err) {
                thrown = err;
            }
            if (!thrown) {
                throw new Error("Expected function to throw, but it did not");
            }
            if (expectedMessage !== undefined && !thrown.message.includes(expectedMessage)) {
                throw new Error(
                    `Expected error message to include "${expectedMessage}", received "${thrown.message}"`
                );
            }
        },
    };
}

/* ------------------------------------------------------------------
 * Tests
 * ------------------------------------------------------------------ */
describe("Stack", () => {
    let stack;

    beforeEach(() => {
        stack = new Stack();
    });

    test("performs a number of valid push and pop operations", () => {
        stack.push(1);
        stack.push(2);
        stack.push(3);
        stack.push(4);
        stack.push(5);
        const popped = stack.pop();
        expect(popped).toBe(5);
    });

    test("performs push and pop operations and peeks at the top of the stack", () => {
        stack.push(1);
        stack.push(2);
        stack.push(3);
        stack.pop();
        expect(stack.peek()).toBe(2);
    });

    test("performs push and pop operations and checks size", () => {
        stack.push(1);
        stack.push(2);
        stack.pop();
        expect(stack.size()).toBe(1);
    });

    test("performs push and pop operations and checks if empty and it is not", () => {
        stack.push(1);
        stack.push(2);
        stack.pop();
        expect(stack.isEmpty()).toBeFalsy();
    });

    test("performs push and pop operations and checks if empty and it is", () => {
        stack.push(1);
        stack.pop();
        expect(stack.isEmpty()).toBeTruthy();
    });

    test("tries to pop from an empty stack", () => {
        expect(() => stack.pop()).toThrowError("Stack is empty.");
    });

    test("tries to peek at the top of an empty stack", () => {
        expect(() => stack.peek()).toThrowError("Stack is empty.");
    });
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0 && typeof process !== "undefined") {
    process.exitCode = 1;
}