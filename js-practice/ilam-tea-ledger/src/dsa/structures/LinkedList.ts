class Node<T> {
  constructor(public value: T, public next: Node<T> | null = null) {}
}

/** A small singly linked list; intentionally avoids native collection helpers. */
export class LinkedList<T> implements Iterable<T> {
  private head: Node<T> | null = null;
  private tail: Node<T> | null = null;
  private count = 0;

  addLast(value: T): void {
    const node = new Node(value);
    if (this.tail === null) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
    this.count += 1;
  }

  removeFirst(): T | undefined {
    if (this.head === null) return undefined;
    const value = this.head.value;
    this.head = this.head.next;
    this.count -= 1;
    if (this.head === null) this.tail = null;
    return value;
  }

  size(): number {
    return this.count;
  }

  iterator(): Iterator<T> {
    let current = this.head;
    return {
      next(): IteratorResult<T> {
        if (current === null) return { done: true, value: undefined };
        const value = current.value;
        current = current.next;
        return { done: false, value };
      },
    };
  }

  [Symbol.iterator](): Iterator<T> {
    return this.iterator();
  }

  toArray(): T[] {
    const values: T[] = [];
    for (const value of this) values.push(value);
    return values;
  }
}
