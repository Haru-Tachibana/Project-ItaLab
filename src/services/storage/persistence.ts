export interface StorageStatus {
  /** Space used by this site. Null when the browser does not say. */
  usedBytes: number | null;
  /** True when the browser promised not to clear this site by itself. */
  isPersistent: boolean;
}

export async function readStorageStatus(): Promise<StorageStatus> {
  try {
    const { usage } = await navigator.storage.estimate();
    return { usedBytes: usage ?? null, isPersistent: await navigator.storage.persisted() };
  } catch (error) {
    console.warn("The storage status is not available", error);
    return { usedBytes: null, isPersistent: false };
  }
}

/**
 * Asks the browser not to clear this site's data when space runs low. Browsers may decline, which
 * changes nothing else. Resolves to whether they agreed.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    return await navigator.storage.persist();
  } catch (error) {
    console.warn("Persistent storage is not available", error);
    return false;
  }
}
