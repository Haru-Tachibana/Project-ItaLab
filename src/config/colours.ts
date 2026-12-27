export interface ColourSwatch {
  id: string;
  hex: string;
}

/** Preset colours, ordered from light through warm to cool and dark. */
export const COLOUR_SWATCHES: readonly ColourSwatch[] = [
  { id: "white", hex: "#FFFFFF" },
  { id: "cream", hex: "#FAF4E8" },
  { id: "apricot", hex: "#F2E8DA" },
  { id: "butter", hex: "#E8CF8E" },
  { id: "blossom", hex: "#F0C9D2" },
  { id: "dusty-pink", hex: "#D3A0AE" },
  { id: "rose", hex: "#A34F63" },
  { id: "wine", hex: "#7A2438" },
  { id: "caramel", hex: "#A9744F" },
  { id: "sage", hex: "#A9C3AE" },
  { id: "forest", hex: "#33594B" },
  { id: "misty-blue", hex: "#8FA9CF" },
  { id: "navy", hex: "#2E3F63" },
  { id: "lilac", hex: "#C8B6DB" },
  { id: "grape", hex: "#6A4C86" },
  { id: "silver", hex: "#B9B6BB" },
  { id: "grey", hex: "#8E8B94" },
  { id: "black", hex: "#262326" },
];
