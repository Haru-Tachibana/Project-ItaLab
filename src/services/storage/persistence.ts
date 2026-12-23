/**
 * Asks the browser not to clear this site's data when space runs low. Browsers may decline, which
 * changes nothing else.
 */
export async function requestPersistentStorage(): Promise<void> {
  try {
    await navigator.storage.persist();
  } catch (error) {
    console.warn("Persistent storage is not available", error);
  }
}
