import type { PointMm, RectMm } from "./geometry";

export const PATTERN_TYPES = ["solid", "dots", "hearts"] as const;
export type PatternType = (typeof PATTERN_TYPES)[number];

export interface PatternSettings {
  type: PatternType;
  colour: string;
  sizeMm: number;
  spacingXMm: number;
  spacingYMm: number;
  rotationDegrees: number;
  /** Multiplier on how tightly motifs repeat. 1 uses the spacing as given. */
  density: number;
}

export const PATTERN_LIMITS = {
  sizeMm: { min: 2, max: 40, step: 1 },
  spacingMm: { min: 6, max: 80, step: 1 },
  rotationDegrees: { min: 0, max: 90, step: 1 },
  density: { min: 0.5, max: 2, step: 0.1 },
} as const;

/** Alternate rows shift by half a step, as in a classic polka dot. */
const ALTERNATE_ROW_SHIFT = 0.5;

/** Motif centres covering the area, on a staggered grid rotated around the area's centre. */
export function generatePatternPositions(area: RectMm, settings: PatternSettings): PointMm[] {
  if (settings.type === "solid") {
    return [];
  }

  const stepX = settings.spacingXMm / settings.density;
  const stepY = settings.spacingYMm / settings.density;
  const centreX = area.xMm + area.widthMm / 2;
  const centreY = area.yMm + area.heightMm / 2;
  const reach = Math.hypot(area.widthMm, area.heightMm) / 2 + settings.sizeMm;
  const columns = Math.ceil(reach / stepX);
  const rows = Math.ceil(reach / stepY);
  const radians = (settings.rotationDegrees * Math.PI) / 180;
  const margin = settings.sizeMm;
  const positions: PointMm[] = [];

  for (let row = -rows; row <= rows; row += 1) {
    const shift = row % 2 === 0 ? 0 : ALTERNATE_ROW_SHIFT;
    for (let column = -columns; column <= columns; column += 1) {
      const gridX = (column + shift) * stepX;
      const gridY = row * stepY;
      const xMm = centreX + gridX * Math.cos(radians) - gridY * Math.sin(radians);
      const yMm = centreY + gridX * Math.sin(radians) + gridY * Math.cos(radians);
      const isVisible =
        xMm >= area.xMm - margin &&
        xMm <= area.xMm + area.widthMm + margin &&
        yMm >= area.yMm - margin &&
        yMm <= area.yMm + area.heightMm + margin;
      if (isVisible) {
        positions.push({ xMm, yMm });
      }
    }
  }
  return positions;
}
