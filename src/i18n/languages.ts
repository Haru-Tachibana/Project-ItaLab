import type { Strings } from "./types";

export interface Language {
  /** A BCP 47 tag. It also sets the language of the page, for screen readers and fonts. */
  id: string;
  /** In the language itself, so that its speakers recognise it. */
  name: string;
  /** Fetches the texts, and fonts if the shared ones lack the characters. */
  load: () => Promise<Strings>;
  /** Only for languages that need fonts of their own. Those left out are the shared ones. */
  fonts?: { body?: string; display?: string; logo?: string };
}

/**
 * Every language on offer. To add one, copy a folder, translate its files and add an entry here.
 * The type checker lists anything still missing.
 */
export const LANGUAGES = [
  {
    id: "zh-CN",
    name: "简体中文",
    load: async () => (await import("./zh-CN")).strings,
  },
  {
    id: "en-GB",
    name: "English",
    load: async () => {
      const [{ strings }] = await Promise.all([import("./en-GB"), import("./en-GB/fonts")]);
      return strings;
    },
    // The letters of the shared display font are angular. Designs may still have Chinese names.
    fonts: {
      display: '"Sour Gummy", "ZCOOL KuaiLe", var(--font-sans)',
      logo: '"Sour Gummy", sans-serif',
    },
  },
  {
    id: "ja",
    name: "日本語",
    load: async () => {
      const [{ strings }] = await Promise.all([import("./ja"), import("./ja/fonts")]);
      return strings;
    },
    fonts: {
      body: '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Hiragino Sans", sans-serif',
      display: '"Mochiy Pop One", "Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif',
    },
  },
] as const satisfies readonly Language[];

export type LanguageId = (typeof LANGUAGES)[number]["id"];

/** For visitors whose browser asks for none of the languages on offer. */
const FALLBACK_LANGUAGE: LanguageId = "en-GB";

export function isLanguageId(value: string | null): value is LanguageId {
  return LANGUAGES.some(({ id }) => id === value);
}

const primaryTag = (tag: string) => tag.toLowerCase().split("-")[0];

/** The first language a browser asks for that is on offer. Regions are ignored. */
export function matchLanguage(preferred: readonly string[]): LanguageId {
  for (const tag of preferred) {
    const match = LANGUAGES.find(({ id }) => primaryTag(id) === primaryTag(tag));
    if (match) {
      return match.id;
    }
  }
  return FALLBACK_LANGUAGE;
}
