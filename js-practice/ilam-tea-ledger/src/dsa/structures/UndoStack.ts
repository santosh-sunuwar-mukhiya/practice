/** Last-in-first-out stack used to restore edit and delete snapshots. */
export class UndoStack<T> {
  private readonly items: T[] = [];

  push(value: T): void {
    this.items[this.items.length] = value;
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const last = this.items[this.items.length - 1];
    this.items.length -= 1;
    return last;
  }

  size(): number {
    return this.items.length;
  }
}
