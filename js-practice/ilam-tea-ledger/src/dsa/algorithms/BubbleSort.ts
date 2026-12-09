export class BubbleSort<T> {
  comparisons = 0;
  swaps = 0;
  moves = 0;

  sort(input: T[], compare: (a: T, b: T) => number): T[] {
    this.comparisons = 0;
    this.swaps = 0;
    this.moves = 0;
    const items: T[] = [];
    for (let i = 0; i < input.length; i += 1) { items.push(input[i]); this.moves += 1; }
    for (let end = items.length - 1; end > 0; end -= 1) {
      let changed = false;
      for (let i = 0; i < end; i += 1) {
        this.comparisons += 1;
        // Swapping only when greater preserves stability for equal keys.
        if (compare(items[i], items[i + 1]) > 0) {
          const temporary = items[i];
          items[i] = items[i + 1];
          items[i + 1] = temporary;
          this.swaps += 1;
          this.moves += 3;
          changed = true;
        }
      }
      if (!changed) break;
    }
    return items;
  }
}
