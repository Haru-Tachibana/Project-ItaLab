import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ThemeColours } from "@/domain/theme";
import { DEFAULT_THEME_ID, themeRegistry } from "./themes";

const READABLE_CONTRAST = 4.5;

function luminance(hexColour: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hexColour.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string): number {
  const [light = 0, dark = 0] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

describe("themes", () => {
  it.each(themeRegistry.all)("$name keeps text readable", ({ colours }) => {
    const pairs: [keyof ThemeColours, keyof ThemeColours][] = [
      ["ink", "accent"],
      ["ink", "stageStrong"],
      ["muted", "stage"],
      ["accentDeep", "stageStrong"],
      ["accentDeep", "canvas"],
      ["muted", "canvas"],
    ];
    for (const [text, background] of pairs) {
      expect(
        contrast(colours[text], colours[background]),
        `${text} on ${background}`,
      ).toBeGreaterThanOrEqual(READABLE_CONTRAST);
    }
  });

  it("repeats the default colours in the stylesheet", () => {
    const stylesheet = readFileSync("src/index.css", "utf8");
    for (const [role, colour] of Object.entries(themeRegistry.get(DEFAULT_THEME_ID).colours)) {
      const property = role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      expect(stylesheet).toContain(`--color-${property}: ${colour};`);
    }
  });
});
