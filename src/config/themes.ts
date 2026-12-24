import type { Theme } from "@/domain/theme";
import { createRegistry } from "./registry";

export const DEFAULT_THEME_ID = "pink";

/**
 * Pink came first. The others keep its lightness in OKLCH for every role and change only the hue,
 * with slightly less chroma, so contrast stays the same. The logo and the bags keep their colours.
 */
export const themeRegistry = createRegistry<Theme>("theme", [
  {
    id: DEFAULT_THEME_ID,
    name: "樱花粉",
    // Repeated in index.css, where Tailwind needs them. A test compares the two.
    colours: {
      canvas: "#fff9fa",
      stage: "#ffeaf0",
      stageStrong: "#ffd8e4",
      control: "#a07a89",
      ink: "#53323f",
      muted: "#855f70",
      accent: "#ff8bb0",
      accentStrong: "#ee6c98",
      accentDeep: "#a0315c",
    },
  },
  {
    id: "lavender",
    name: "薰衣草",
    colours: {
      canvas: "#fbfafe",
      stage: "#f2edfe",
      stageStrong: "#e8defe",
      control: "#8b80a0",
      ink: "#413854",
      muted: "#706586",
      accent: "#c3a0ff",
      accentStrong: "#ae85f1",
      accentDeep: "#6e49a3",
    },
  },
  {
    id: "sky",
    name: "天空蓝",
    colours: {
      canvas: "#f8fbfe",
      stage: "#e5f3fd",
      stageStrong: "#cee8fc",
      control: "#6f8b9f",
      ink: "#284152",
      muted: "#537085",
      accent: "#64bffc",
      accentStrong: "#36a8ec",
      accentDeep: "#046798",
    },
  },
  {
    id: "mint",
    name: "薄荷绿",
    colours: {
      canvas: "#f8fcfa",
      stage: "#e5f5ee",
      stageStrong: "#ceecdf",
      control: "#6f8f82",
      ink: "#274539",
      muted: "#537467",
      accent: "#5fcda7",
      accentStrong: "#28b88e",
      accentDeep: "#017255",
    },
  },
]);
