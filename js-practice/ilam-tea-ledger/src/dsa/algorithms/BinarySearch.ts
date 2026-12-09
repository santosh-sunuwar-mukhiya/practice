export class BinarySearch<T> {
  comparisons = 0;
  swaps = 0;
  moves = 0;

  lowerBound(items: T[], target: T, compare: (a: T, b: T) => number): number {
    this.comparisons = 0;
    this.swaps = 0;
    this.moves = 0;
    let low = 0;
    let high = items.length;
    while (low < high) {
      const mid = low + Math.floor((high - low) / 2);
      this.comparisons += 1;
      if (compare(items[mid], target) < 0) low = mid + 1;
      else high = mid;
    }
    return low;
  }

  exact(items: T[], target: T, compare: (a: T, b: T) => number): number {
    const insertionPoint = this.lowerBound(items, target, compare);
    if (insertionPoint < items.length) {
      this.comparisons += 1;
      if (compare(items[insertionPoint], target) === 0) return insertionPoint;
    }
    return -1;
  }
}
