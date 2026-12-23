import type { LayoutItem, LayoutTemplate } from "@/domain/layout";
import { landscape, layoutsFor, portrait } from "./builders";

interface BadgeGridRow {
  item: LayoutItem;
  name: string;
  /** Columns and rows for each panel, following the badge reference sheets. */
  grids: Record<string, readonly (readonly [columns: number, rows: number])[]>;
}

function badgeGrids(
  item: LayoutItem,
  name: string,
  ribbonS: readonly [number, number],
  ribbonL: readonly [number, number],
  largeWindowS: readonly [number, number],
  largeWindowL: readonly [number, number],
): BadgeGridRow {
  return {
    item,
    name,
    grids: {
      "ribbon-s-panel": [ribbonS],
      "ribbon-l-panel": [ribbonL],
      "large-window-s-panel": [largeWindowS],
      "large-window-l-panel": [largeWindowL],
    },
  };
}

const BADGE_GRIDS: BadgeGridRow[] = [
  badgeGrids(portrait("badge-75"), "75mm 吧唧", [4, 3], [5, 4], [4, 3], [5, 4]),
  badgeGrids(portrait("badge-65"), "65mm 吧唧", [5, 3], [6, 5], [5, 3], [6, 5]),
  badgeGrids(portrait("badge-58"), "58mm 吧唧", [5, 4], [6, 5], [5, 4], [6, 5]),
  { item: portrait("badge-58"), name: "58mm 吧唧", grids: { "ribbon-l-panel": [[7, 5]] } },
  badgeGrids(portrait("badge-56"), "56mm 吧唧", [5, 4], [7, 5], [5, 4], [7, 5]),
  badgeGrids(portrait("badge-50"), "50mm 吧唧", [6, 4], [7, 5], [6, 4], [7, 5]),
  badgeGrids(portrait("badge-oval"), "椭圆吧唧", [4, 2], [6, 3], [5, 2], [6, 3]),
  badgeGrids(portrait("badge-rectangle"), "长方形吧唧竖排", [5, 2], [6, 3], [5, 2], [6, 3]),
  badgeGrids(landscape("badge-rectangle"), "长方形吧唧横排", [3, 3], [4, 4], [3, 3], [4, 4]),
  badgeGrids(portrait("badge-rectangle-small"), "小方形吧唧竖排", [6, 3], [8, 4], [6, 3], [8, 4]),
  badgeGrids(landscape("badge-rectangle-small"), "小方形吧唧横排", [4, 4], [5, 5], [4, 4], [5, 5]),
  badgeGrids(portrait("badge-square"), "正方形吧唧", [5, 4], [7, 5], [6, 4], [7, 5]),
  badgeGrids(landscape("badge-heart"), "爱心吧唧", [5, 4], [6, 5], [5, 4], [6, 5]),
];

export const BADGE_LAYOUTS: LayoutTemplate[] = BADGE_GRIDS.flatMap(({ item, name, grids }) =>
  Object.entries(grids).flatMap(([panelId, sizes]) =>
    sizes.map(([columns, rows]) => layoutsFor(panelId).badgeGrid(item, name, columns, rows)),
  ),
);
