import type { BagAppearance } from "@/domain/design";
import { createRegistry } from "./registry";

export interface AppearancePreset {
  id: string;
  appearance: BagAppearance;
}

const DEFAULT_PATTERN: BagAppearance["pattern"] = {
  type: "solid",
  colour: "#F0C9D2",
  sizeMm: 8,
  density: 1,
};

/** Every bag starts out cream all over, like the real ones, whose ribbons match the fabric. */
const CREAM_COLOURS: BagAppearance["colours"] = {
  body: "#FAF4E8",
  ribbon: null,
  bow: null,
  windowBorder: null,
  lining: null,
};

export const appearanceRegistry = createRegistry<AppearancePreset>("appearance", [
  {
    id: "cream-satin",
    appearance: {
      materialId: "satin",
      colours: CREAM_COLOURS,
      visibleComponents: { ribbon: true, bow: false },
      pattern: DEFAULT_PATTERN,
      patternTargets: ["body"],
    },
  },
  {
    id: "cream-nylon",
    appearance: {
      materialId: "nylon",
      colours: CREAM_COLOURS,
      visibleComponents: { ribbon: false, bow: true },
      pattern: DEFAULT_PATTERN,
      patternTargets: ["body"],
    },
  },
]);
