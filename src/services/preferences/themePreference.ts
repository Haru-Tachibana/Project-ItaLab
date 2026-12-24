/** Belongs to this browser rather than to a design, so it stays out of the database and backups. */
const THEME_KEY = "italab-theme";

export function readThemeId(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch (error) {
    console.warn("Could not read the chosen theme", error);
    return null;
  }
}

export function keepThemeId(themeId: string): void {
  try {
    localStorage.setItem(THEME_KEY, themeId);
  } catch (error) {
    // The theme still applies until the page closes.
    console.warn("Could not keep the chosen theme", error);
  }
}
