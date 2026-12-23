import type { BagAppearance } from "@/domain/design";
import { createRegistry } from "./registry";

export interface AppearancePreset {
  id: string;
  appearance: BagAppearance;
}

const DEFAULT_PATTERN: BagAppearance["pattern"] = {
  type: "solid",
  colour: "#FFFFFF",
  sizeMm: 8,
  spacingXMm: 26,
  spacingYMm: 18,
  rotationDegrees: 0,
  density: 1,
};

export const appearanceRegistry = createRegistry<AppearancePreset>("appearance", [
  {
    id: "rose-satin",
    appearance: {
      materialId: "satin",
      colours: {
        body: "#D3A0AE",
        strap: "#D3A0AE",
        ribbon: "#8A2F47",
        bow: "#8A2F47",
        frill: "#EBCFD5",
        windowBorder: "#C48D9C",
        lining: "#7A2438",
      },
      visibleComponents: { ribbon: true, bow: true, frill: false },
      pattern: DEFAULT_PATTERN,
      patternTargets: ["body"],
    },
  },
  {
    id: "pearl-nylon",
    appearance: {
      materialId: "nylon",
      colours: {
        body: "#E3E1E4",
        strap: "#E3E1E4",
        ribbon: "#9A8FB0",
        bow: "#9A8FB0",
        frill: "#F1EEF4",
        windowBorder: "#CBC8CE",
        lining: "#F4F2F0",
      },
      visibleComponents: { ribbon: false, bow: false, frill: false },
      pattern: DEFAULT_PATTERN,
      patternTargets: ["body"],
    },
  },
]);

export const COLOUR_SWATCHES = [
  "#FFFFFF",
  "#F2E8DA",
  "#D3A0AE",
  "#A34F63",
  "#7A2438",
  "#C8B6DB",
  "#8FA9CF",
  "#2E3F63",
  "#A9C3AE",
  "#E8CF8E",
  "#8B8589",
  "#262326",
] as const;
