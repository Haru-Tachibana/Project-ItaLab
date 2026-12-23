export interface Registry<T extends { id: string }> {
  all: readonly T[];
  has: (id: string) => boolean;
  get: (id: string) => T;
}

/** Looks up configuration by ID. Duplicate and unknown IDs are programming errors, so both throw. */
export function createRegistry<T extends { id: string }>(
  label: string,
  entries: readonly T[],
): Registry<T> {
  const byId = new Map<string, T>();
  for (const entry of entries) {
    if (byId.has(entry.id)) {
      throw new Error(`Duplicate ${label} id: ${entry.id}`);
    }
    byId.set(entry.id, entry);
  }

  return {
    all: entries,
    has: (id) => byId.has(id),
    get: (id) => {
      const entry = byId.get(id);
      if (!entry) {
        throw new Error(`Unknown ${label} id: ${id}`);
      }
      return entry;
    },
  };
}
