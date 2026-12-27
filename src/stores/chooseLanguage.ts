import { isLanguageId, matchLanguage, showLanguage, type LanguageId } from "@/i18n";
import { languagePreference } from "@/services/preferences/languagePreference";

/** Shows the language chosen before or, on a first visit, the one the browser asks for. */
export function startLanguage(): Promise<void> {
  const chosen = languagePreference.read();
  return showLanguage(isLanguageId(chosen) ? chosen : matchLanguage(navigator.languages));
}

export async function chooseLanguage(languageId: LanguageId): Promise<void> {
  try {
    await showLanguage(languageId);
    languagePreference.keep(languageId);
  } catch (error) {
    // Without a connection, the page simply stays in the language it has.
    console.warn("Could not load the language", error);
  }
}
