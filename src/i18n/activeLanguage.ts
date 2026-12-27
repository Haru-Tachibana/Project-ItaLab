import { create } from "zustand";
import { LANGUAGES, type Language, type LanguageId } from "./languages";
import type { Strings } from "./types";

interface ActiveLanguage {
  language: Language;
  strings: Strings;
}

/** Null until the first language has loaded, which happens before anything is drawn. */
const useActiveLanguage = create<{ active: ActiveLanguage | null }>()(() => ({ active: null }));

let latestRequest = 0;

/** Loads a language and switches everything on screen to it. The last request wins. */
export async function showLanguage(languageId: LanguageId): Promise<void> {
  latestRequest += 1;
  const request = latestRequest;
  const language = LANGUAGES.find(({ id }) => id === languageId);
  if (!language) {
    throw new Error(`Unknown language: ${languageId}`);
  }
  const strings = await language.load();
  if (request === latestRequest) {
    useActiveLanguage.setState({ active: { language, strings } });
  }
}

function loaded(active: ActiveLanguage | null): ActiveLanguage {
  if (!active) {
    throw new Error("No language has been loaded yet");
  }
  return active;
}

/** The texts for a component, which is drawn again when the language changes. */
export function useStrings(): Strings {
  return useActiveLanguage(({ active }) => loaded(active).strings);
}

export function useLanguage(): Language {
  return useActiveLanguage(({ active }) => loaded(active).language);
}

/** The texts at this moment, for code outside components. Never keep the result. */
export function currentStrings(): Strings {
  return loaded(useActiveLanguage.getState().active).strings;
}
