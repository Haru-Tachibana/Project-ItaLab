import type { PointMm, RectMm } from "./geometry";

export const PATTERN_TYPES = ["solid", "dots", "hearts"] as const;
export type PatternType = (typeof PATTERN_TYPES)[number];

export interface PatternSettings {
  type: PatternType;
  colour: string;
  sizeMm: number;
  /** How tightly motifs repeat. 1 is the standard spacing and higher values are closer. */
  density: number;
}

export const PATTERN_LIMITS = {
  sizeMm: { min: 4, max: 40, step: 1 },
  density: { min: 0.5, max: 2, step: 0.1 },
} as const;

/**
 * Spacing between motif centres as a multiple of motif size. It scales with the motif, and
 * leaves a gap between neighbours even at the highest density.
 */
const COLUMN_SPACING_RATIO = 3.2;
const ROW_SPACING_RATIO = 2.2;

/** Alternate rows shift by half a step, as in a classic polka dot. */
const ALTERNATE_ROW_SHIFT = 0.5;

/** Motif centres covering the area, on a staggered grid centred on the area. */
export function generatePatternPositions(area: RectMm, settings: PatternSettings): PointMm[] {
  if (settings.type === "solid") {
    return [];
  }

  const stepX = (settings.sizeMm * COLUMN_SPACING_RATIO) / settings.density;
  const stepY = (settings.sizeMm * ROW_SPACING_RATIO) / settings.density;
  const centreX = area.xMm + area.widthMm / 2;
  const centreY = area.yMm + area.heightMm / 2;
  // One extra step on each side covers motifs that are cut off by the edge.
  const columns = Math.ceil(area.widthMm / 2 / stepX) + 1;
  const rows = Math.ceil(area.heightMm / 2 / stepY) + 1;
  const positions: PointMm[] = [];

  for (let row = -rows; row <= rows; row += 1) {
    const shift = row % 2 === 0 ? 0 : ALTERNATE_ROW_SHIFT;
    for (let column = -columns; column <= columns; column += 1) {
      positions.push({ xMm: centreX + (column + shift) * stepX, yMm: centreY + row * stepY });
    }
  }
  return positions;
}
