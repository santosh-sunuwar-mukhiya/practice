export class StoreError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'StoreError';
  }
}

/** JSON localStorage repository. This plays the role of CSV/file IO in Swing. */
export class FileStore {
  read<T>(key: string): T | null {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch (error) {
      // Java equivalent: IOException (including malformed persisted JSON).
      throw new StoreError('Could not read the ledger store.', error);
    }
  }

  write<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // Java equivalent: IOException (for example, storage quota exceeded).
      throw new StoreError('Could not write the ledger store.', error);
    }
  }
}
