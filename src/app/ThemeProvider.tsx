import { useLayoutEffect, useMemo, type ReactNode } from "react";
import type { ThemeColours } from "@/domain/theme";
import { MarkColoursContext } from "@/rendering/markColours";
import { useThemeStore } from "@/stores/themeStore";

/** The style sheet's name for each colour. */
const CSS_PROPERTIES: Record<keyof ThemeColours, string> = {
  canvas: "--color-canvas",
  stage: "--color-stage",
  stageStrong: "--color-stage-strong",
  control: "--color-control",
  ink: "--color-ink",
  muted: "--color-muted",
  accent: "--color-accent",
  accentStrong: "--color-accent-strong",
  accentDeep: "--color-accent-deep",
};

/** Gives the chosen theme to the style sheet, and to canvases, which cannot read style sheets. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { colours } = useThemeStore((state) => state.theme);

  useLayoutEffect(() => {
    for (const role of Object.keys(CSS_PROPERTIES) as (keyof ThemeColours)[]) {
      document.documentElement.style.setProperty(CSS_PROPERTIES[role], colours[role]);
    }
  }, [colours]);

  const markColours = useMemo(
    () => ({
      selection: colours.accent,
      emptyFill: colours.stageStrong,
      emptyStroke: colours.accentStrong,
    }),
    [colours],
  );
  return <MarkColoursContext value={markColours}>{children}</MarkColoursContext>;
}
