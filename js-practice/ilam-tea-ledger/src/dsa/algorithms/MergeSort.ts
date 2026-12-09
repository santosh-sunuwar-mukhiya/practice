export class MergeSort<T> {
  comparisons = 0;
  swaps = 0;
  moves = 0;

  sort(input: T[], compare: (a: T, b: T) => number): T[] {
    this.comparisons = 0;
    this.swaps = 0;
    this.moves = 0;
    const copy = this.copyArray(input);
    this.mergeSort(copy, 0, copy.length - 1, compare);
    return copy;
  }

  private copyArray(input: T[]): T[] {
    const copy: T[] = new Array<T>(input.length);
    for (let i = 0; i < input.length; i += 1) {
      copy[i] = input[i];
      this.moves += 1;
    }
    return copy;
  }

  private mergeSort(items: T[], left: number, right: number, compare: (a: T, b: T) => number): void {
    if (left >= right) return;
    const middle = Math.floor((left + right) / 2);
    this.mergeSort(items, left, middle, compare);
    this.mergeSort(items, middle + 1, right, compare);
    this.merge(items, left, middle, right, compare);
  }

  private merge(items: T[], left: number, middle: number, right: number, compare: (a: T, b: T) => number): void {
    const merged: T[] = [];
    let i = left;
    let j = middle + 1;
    while (i <= middle && j <= right) {
      this.comparisons += 1;
      // <= keeps the merge stable when keys compare equal.
      if (compare(items[i], items[j]) <= 0) {
        merged.push(items[i]); i += 1;
      } else {
        merged.push(items[j]); j += 1;
      }
      this.moves += 1;
    }
    while (i <= middle) { merged.push(items[i]); i += 1; this.moves += 1; }
    while (j <= right) { merged.push(items[j]); j += 1; this.moves += 1; }
    for (let k = 0; k < merged.length; k += 1) {
      items[left + k] = merged[k];
      this.moves += 1;
    }
  }
}
