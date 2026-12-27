/**
 * A choice that belongs to this browser rather than to a design, so it stays out of the database
 * and backups. Browsers may refuse storage. The choice then applies until the page closes.
 */
export function storedPreference(key: string) {
  return {
    read: (): string | null => {
      try {
        return localStorage.getItem(key);
      } catch (error) {
        console.warn(`Could not read ${key}`, error);
        return null;
      }
    },
    keep: (value: string): void => {
      try {
        localStorage.setItem(key, value);
      } catch (error) {
        console.warn(`Could not keep ${key}`, error);
      }
    },
  };
}
