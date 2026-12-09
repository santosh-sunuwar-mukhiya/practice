export class LinearSearch<T> {
  comparisons = 0;
  swaps = 0;
  moves = 0;
  search(items: T[], predicate: (item: T) => boolean): T[] {
    this.comparisons = 0;
    this.swaps = 0;
    this.moves = 0;
    const matches: T[] = [];
    for (let i = 0; i < items.length; i += 1) {
      this.comparisons += 1;
      if (predicate(items[i])) { matches.push(items[i]); this.moves += 1; }
    }
    return matches;
  }
}
