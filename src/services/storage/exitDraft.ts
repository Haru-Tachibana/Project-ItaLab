import type { Design } from "@/domain/design";
import { readStoredDesign } from "./readStoredDesign";

/**
 * A closing page has no time to finish a database write, but localStorage writes at once. The
 * newest design waits here until the database has it.
 */
const EXIT_DRAFT_KEY = "italab-exit-draft";

export function keepExitDraft(design: Design): void {
  try {
    localStorage.setItem(EXIT_DRAFT_KEY, JSON.stringify(design));
  } catch (error) {
    console.warn("Could not keep the latest changes while leaving", error);
  }
}

export function readExitDraft(): Design | null {
  try {
    const stored = localStorage.getItem(EXIT_DRAFT_KEY);
    return stored ? readStoredDesign(JSON.parse(stored)) : null;
  } catch (error) {
    console.warn("Could not read the changes kept while leaving", error);
    return null;
  }
}

export function clearExitDraft(): void {
  try {
    localStorage.removeItem(EXIT_DRAFT_KEY);
  } catch (error) {
    console.warn("Could not clear the changes kept while leaving", error);
  }
}
