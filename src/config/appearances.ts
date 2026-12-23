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

/** Every bag starts out cream. Small steps in tone keep the parts distinguishable. */
const CREAM_COLOURS: BagAppearance["colours"] = {
  body: "#FAF4E8",
  ribbon: "#F2E8DA",
  bow: "#F2E8DA",
  windowBorder: "#F2E8DA",
  lining: "#FAF4E8",
};

export const appearanceRegistry = createRegistry<AppearancePreset>("appearance", [
  {
    id: "cream-satin",
    appearance: {
      materialId: "satin",
      colours: CREAM_COLOURS,
      visibleComponents: { ribbon: true, bow: true },
      pattern: DEFAULT_PATTERN,
      patternTargets: ["body"],
    },
  },
  {
    id: "cream-nylon",
    appearance: {
      materialId: "nylon",
      colours: CREAM_COLOURS,
      visibleComponents: { ribbon: false, bow: false },
      pattern: DEFAULT_PATTERN,
      patternTargets: ["body"],
    },
  },
]);
