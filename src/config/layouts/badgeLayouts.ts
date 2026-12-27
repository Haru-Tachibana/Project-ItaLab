import type { LayoutItem, LayoutTemplate } from "@/domain/layout";
import { landscape, layoutsFor, portrait } from "./builders";

interface BadgeGridRow {
  item: LayoutItem;
  /** Columns and rows for each panel, following the badge reference sheets. */
  grids: Record<string, readonly (readonly [columns: number, rows: number])[]>;
}

function badgeGrids(
  item: LayoutItem,
  ribbonS: readonly [number, number],
  ribbonL: readonly [number, number],
  largeWindowS: readonly [number, number],
  largeWindowL: readonly [number, number],
): BadgeGridRow {
  return {
    item,
    grids: {
      "ribbon-s-panel": [ribbonS],
      "ribbon-l-panel": [ribbonL],
      "large-window-s-panel": [largeWindowS],
      "large-window-l-panel": [largeWindowL],
    },
  };
}

const BADGE_GRIDS: BadgeGridRow[] = [
  badgeGrids(portrait("badge-75"), [4, 3], [5, 4], [4, 3], [5, 4]),
  badgeGrids(portrait("badge-65"), [5, 3], [6, 5], [5, 3], [6, 5]),
  badgeGrids(portrait("badge-58"), [5, 4], [6, 5], [5, 4], [6, 5]),
  { item: portrait("badge-58"), grids: { "ribbon-l-panel": [[7, 5]] } },
  badgeGrids(portrait("badge-56"), [5, 4], [7, 5], [5, 4], [7, 5]),
  badgeGrids(portrait("badge-50"), [6, 4], [7, 5], [6, 4], [7, 5]),
  badgeGrids(portrait("badge-oval"), [4, 2], [6, 3], [5, 2], [6, 3]),
  badgeGrids(portrait("badge-rectangle"), [5, 2], [6, 3], [5, 2], [6, 3]),
  badgeGrids(landscape("badge-rectangle"), [3, 3], [4, 4], [3, 3], [4, 4]),
  badgeGrids(portrait("badge-rectangle-small"), [6, 3], [8, 4], [6, 3], [8, 4]),
  badgeGrids(landscape("badge-rectangle-small"), [4, 4], [5, 5], [4, 4], [5, 5]),
  badgeGrids(portrait("badge-square"), [5, 4], [7, 5], [6, 4], [7, 5]),
  badgeGrids(landscape("badge-heart"), [5, 4], [6, 5], [5, 4], [6, 5]),
];

export const BADGE_LAYOUTS: LayoutTemplate[] = BADGE_GRIDS.flatMap(({ item, grids }) =>
  Object.entries(grids).flatMap(([panelId, sizes]) =>
    sizes.map(([columns, rows]) => layoutsFor(panelId).grid(item, columns, rows)),
  ),
);
