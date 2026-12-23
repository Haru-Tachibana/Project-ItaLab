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
  density: 1,
};

export const appearanceRegistry = createRegistry<AppearancePreset>("appearance", [
  {
    id: "rose-satin",
    appearance: {
      materialId: "satin",
      colours: {
        body: "#D3A0AE",
        ribbon: "#8A2F47",
        bow: "#8A2F47",
        windowBorder: "#C48D9C",
        lining: "#7A2438",
      },
      visibleComponents: { ribbon: true, bow: true },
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
        ribbon: "#9A8FB0",
        bow: "#9A8FB0",
        windowBorder: "#CBC8CE",
        lining: "#F4F2F0",
      },
      visibleComponents: { ribbon: false, bow: false },
      pattern: DEFAULT_PATTERN,
      patternTargets: ["body"],
    },
  },
]);
