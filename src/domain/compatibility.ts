import { containsRect, rectsOverlap, rotatedBounds, type RectMm } from "./geometry";
import { usableArea, type DisplayPanelDefinition } from "./panel";

export type Compatibility = "fits" | "fits-with-overlap" | "out-of-bounds";

export interface PlacedRect extends RectMm {
  rotationDegrees?: number;
}

/**
 * Collectors routinely overlap items, so overlap is reported but allowed.
 * An item that leaves the usable area does not physically fit.
 * Overlap is measured on bounding boxes, so round badges may be reported early.
 */
export function checkCompatibility(
  panel: DisplayPanelDefinition,
  items: readonly PlacedRect[],
): Compatibility {
  const area = usableArea(panel);
  const bounds = items.map((item) => rotatedBounds(item, item.rotationDegrees ?? 0));

  if (bounds.some((rect) => !containsRect(area, rect))) {
    return "out-of-bounds";
  }

  const hasOverlap = bounds.some((rect, index) =>
    bounds.slice(index + 1).some((other) => rectsOverlap(rect, other)),
  );
  return hasOverlap ? "fits-with-overlap" : "fits";
}
