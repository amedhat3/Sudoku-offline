// Stands in for localStorage.
export function fakeStorage(start = {}) {
  const data = new Map(Object.entries(start));
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: (k) => { data.delete(k); },
    keys: () => [...data.keys()],
  };
}
