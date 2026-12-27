import { useLayoutEffect, type ReactNode } from "react";
import { useLanguage, useStrings } from "@/i18n";

/** Tells the document which language it is in, and gives the style sheet fonts that suit it. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const { id, fonts } = useLanguage();
  const { description } = useStrings().common;

  useLayoutEffect(() => {
    const { documentElement } = document;
    documentElement.lang = id;
    for (const [property, font] of [
      ["--font-sans", fonts?.body],
      ["--font-display", fonts?.display],
      ["--font-logo", fonts?.logo],
    ] as const) {
      if (font) {
        documentElement.style.setProperty(property, font);
      } else {
        documentElement.style.removeProperty(property);
      }
    }
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [id, fonts, description]);

  return children;
}
