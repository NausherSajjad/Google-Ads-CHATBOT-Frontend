if (typeof window === 'undefined') {
  const g: any = globalThis as any;
  const ls = g.localStorage;
  const needsShim = !ls || typeof ls.getItem !== 'function';
  if (needsShim) {
    const store = new Map<string, string>();
    g.localStorage = {
      getItem(key: string): string | null {
        return store.has(key) ? store.get(key)! : null;
      },
      setItem(key: string, value: string): void {
        store.set(key, String(value));
      },
      removeItem(key: string): void {
        store.delete(key);
      },
      clear(): void {
        store.clear();
      },
      key(index: number): string | null {
        return Array.from(store.keys())[index] ?? null;
      },
      get length() {
        return store.size;
      },
    };
  }
}


