import type { LayoutItem, LayoutTemplate, PositionedLayoutItem } from "@/domain/layout";
import type { Orientation } from "@/domain/merchandise";

export function portrait(definitionId: string): LayoutItem {
  return { definitionId, orientation: "portrait" };
}

export function landscape(definitionId: string): LayoutItem {
  return { definitionId, orientation: "landscape" };
}

export function repeat(item: LayoutItem, count: number): LayoutItem[] {
  return Array.from({ length: count }, () => item);
}

export function at(item: LayoutItem, xMm: number, yMm: number): PositionedLayoutItem {
  return { ...item, xMm, yMm };
}

const ORIENTATION_LABEL: Record<Orientation, string> = { portrait: "竖排", landscape: "横排" };

/** Builds the templates for one panel, so entries do not repeat the panel ID. */
export function layoutsFor(panelId: string) {
  const template = (
    key: string,
    name: string,
    arrangement: LayoutTemplate["arrangement"],
  ): LayoutTemplate => ({ id: `${panelId}/${key}`, name, panelId, arrangement, isCustom: false });

  return {
    grid: (item: LayoutItem, itemName: string, columns: number, rows: number) =>
      template(
        `${item.definitionId}-${item.orientation}-${columns}x${rows}`,
        `${itemName}${ORIENTATION_LABEL[item.orientation]} ${columns}×${rows}`,
        { type: "grid", item, columns, rows },
      ),
    badgeGrid: (item: LayoutItem, itemName: string, columns: number, rows: number) =>
      template(
        `${item.definitionId}-${item.orientation}-${columns}x${rows}`,
        `${itemName} ${columns}×${rows}`,
        { type: "grid", item, columns, rows },
      ),
    rows: (key: string, name: string, groups: LayoutItem[][]) =>
      template(key, name, { type: "rows", groups }),
    columns: (key: string, name: string, groups: LayoutItem[][]) =>
      template(key, name, { type: "columns", groups }),
    explicit: (key: string, name: string, items: PositionedLayoutItem[]) =>
      template(key, name, { type: "explicit", items }),
  };
}
