import { GEOMETRY_TOLERANCE_MM, type SizeMm } from "./geometry";
import { merchandiseFootprint, type MerchandiseDefinition } from "./merchandise";

function countAlong(length: number, itemLength: number): number {
  return Math.floor((length + GEOMETRY_TOLERANCE_MM) / itemLength);
}

/** How many of one item fit in a plain grid, all the same way up and without overlap. */
export function largestTiling(area: SizeMm, definition: MerchandiseDefinition): number {
  const counts = definition.orientations.map((orientation) => {
    const size = merchandiseFootprint(definition, orientation);
    return countAlong(area.widthMm, size.widthMm) * countAlong(area.heightMm, size.heightMm);
  });
  return Math.max(0, ...counts);
}
