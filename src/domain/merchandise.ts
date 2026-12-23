import type { SizeMm } from "./geometry";

export type MerchandiseCategory =
  "card" | "polaroid" | "photograph" | "postcard" | "badge" | "tarot" | "custom";

export type MerchandiseGeometry =
  | { type: "rectangle" }
  | { type: "rounded-rectangle"; cornerRadiusMm: number }
  | { type: "ellipse" }
  | { type: "heart" }
  /** An SVG path drawn in a 1 x 1 box and stretched to the item's size. */
  | { type: "custom"; unitPath: string };

/**
 * Orientation swaps the footprint while the picture stays upright.
 * Turning the physical item, picture included, is a separate rotation.
 */
export type Orientation = "portrait" | "landscape";

export interface MerchandiseDefinition {
  id: string;
  name: string;
  category: MerchandiseCategory;
  dimensions: SizeMm;
  geometry: MerchandiseGeometry;
  orientations: readonly Orientation[];
  rotation: { enabled: boolean; defaultDegrees: number };
}

export function merchandiseFootprint(
  definition: MerchandiseDefinition,
  orientation: Orientation,
): SizeMm {
  const { widthMm, heightMm } = definition.dimensions;
  const longSide = Math.max(widthMm, heightMm);
  const shortSide = Math.min(widthMm, heightMm);
  return orientation === "portrait"
    ? { widthMm: shortSide, heightMm: longSide }
    : { widthMm: longSide, heightMm: shortSide };
}

export function aspectRatio(size: SizeMm): number {
  return size.widthMm / size.heightMm;
}
