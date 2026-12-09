import { LinkedList } from './LinkedList';

/** FIFO queue with a fixed maximum capacity of five items. */
export class RecentQueue<T> {
  private readonly items = new LinkedList<T>();
  constructor(public readonly capacity = 5) {}

  enqueue(value: T): T | undefined {
    let removed: T | undefined;
    if (this.items.size() >= this.capacity) removed = this.items.removeFirst();
    this.items.addLast(value);
    return removed;
  }

  dequeue(): T | undefined {
    return this.items.removeFirst();
  }

  size(): number {
    return this.items.size();
  }

  toArray(): T[] {
    return this.items.toArray();
  }
}
