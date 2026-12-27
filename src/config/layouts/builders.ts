import type { LayoutItem, LayoutTemplate, PositionedLayoutItem } from "@/domain/layout";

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

/** Builds the templates for one panel, so entries do not repeat the panel ID. */
export function layoutsFor(panelId: string) {
  const template = (key: string, arrangement: LayoutTemplate["arrangement"]): LayoutTemplate => ({
    id: `${panelId}/${key}`,
    panelId,
    arrangement,
    isCustom: false,
  });

  return {
    grid: (item: LayoutItem, columns: number, rows: number) =>
      template(`${item.definitionId}-${item.orientation}-${columns}x${rows}`, {
        type: "grid",
        item,
        columns,
        rows,
      }),
    rows: (key: string, groups: LayoutItem[][]) => template(key, { type: "rows", groups }),
    columns: (key: string, groups: LayoutItem[][]) => template(key, { type: "columns", groups }),
    explicit: (key: string, items: PositionedLayoutItem[]) =>
      template(key, { type: "explicit", items }),
  };
}
