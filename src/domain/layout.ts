import type { RectMm, SizeMm } from "./geometry";
import {
  merchandiseFootprint,
  type MerchandiseCategory,
  type MerchandiseDefinition,
  type MerchandiseGeometry,
  type Orientation,
} from "./merchandise";
import { usableArea, type DisplayPanelDefinition } from "./panel";

export interface LayoutItem {
  definitionId: string;
  orientation: Orientation;
}

export interface PositionedLayoutItem extends LayoutItem {
  /** Top-left position, measured from the top-left of the usable area. */
  xMm: number;
  yMm: number;
}

/**
 * How a template arranges merchandise. Templates name merchandise but never state its size.
 * - grid: identical items in columns and rows
 * - rows / columns: groups of mixed items, stacked along one axis
 * - explicit: fixed positions, for staggered arrangements
 */
export type LayoutArrangement =
  | { type: "grid"; item: LayoutItem; columns: number; rows: number }
  | { type: "rows"; groups: readonly (readonly LayoutItem[])[] }
  | { type: "columns"; groups: readonly (readonly LayoutItem[])[] }
  | { type: "explicit"; items: readonly PositionedLayoutItem[] };

export interface LayoutTemplate {
  id: string;
  name: string;
  panelId: string;
  arrangement: LayoutArrangement;
  isCustom: boolean;
}

/** A template position with its size resolved, in panel millimetres. Later slots sit on top. */
export interface MerchandiseSlot extends RectMm {
  id: string;
  definitionId: string;
  category: MerchandiseCategory;
  geometry: MerchandiseGeometry;
  orientation: Orientation;
  /** Clockwise around the centre. The position and size describe the item before it is turned. */
  rotationDegrees: number;
}

export type FindMerchandise = (definitionId: string) => MerchandiseDefinition;

/** Spare room is shared between items, but never spreads them further apart than this. */
const MAXIMUM_GAP_MM = 12;

interface SizedItem extends LayoutItem, SizeMm {
  category: MerchandiseCategory;
  geometry: MerchandiseGeometry;
}

/**
 * Places lengths along one axis. Items are centred with even gaps when there is room,
 * and overlap evenly, edge to edge, when there is not.
 */
export function distributeAlongAxis(lengths: readonly number[], available: number): number[] {
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const gapCount = lengths.length - 1;
  const spare = available - total;
  const evenGap = spare >= 0 ? spare / (gapCount + 2) : spare / Math.max(gapCount, 1);
  const gap = gapCount === 0 ? 0 : Math.min(evenGap, MAXIMUM_GAP_MM);

  let position = (available - total - gap * gapCount) / 2;
  return lengths.map((length) => {
    const start = position;
    position += length + gap;
    return start;
  });
}

export function resolveLayout(
  template: LayoutTemplate,
  panel: DisplayPanelDefinition,
  findMerchandise: FindMerchandise,
): MerchandiseSlot[] {
  const area = usableArea(panel);
  const measure = (item: LayoutItem): SizedItem => {
    const definition = findMerchandise(item.definitionId);
    return {
      ...item,
      ...merchandiseFootprint(definition, item.orientation),
      category: definition.category,
      geometry: definition.geometry,
    };
  };

  return arrange(template.arrangement, area, measure).map((placed, index) => ({
    id: `slot-${index + 1}`,
    definitionId: placed.definitionId,
    category: placed.category,
    geometry: placed.geometry,
    orientation: placed.orientation,
    rotationDegrees: 0,
    xMm: area.xMm + placed.xMm,
    yMm: area.yMm + placed.yMm,
    widthMm: placed.widthMm,
    heightMm: placed.heightMm,
  }));
}

type PlacedItem = SizedItem & { xMm: number; yMm: number };

function arrange(
  arrangement: LayoutArrangement,
  area: SizeMm,
  measure: (item: LayoutItem) => SizedItem,
): PlacedItem[] {
  switch (arrangement.type) {
    case "grid": {
      const row = Array.from({ length: arrangement.columns }, () => measure(arrangement.item));
      return arrangeRows(
        Array.from({ length: arrangement.rows }, () => row),
        area,
      );
    }
    case "rows":
      return arrangeRows(
        arrangement.groups.map((group) => group.map(measure)),
        area,
      );
    case "columns":
      return arrangeColumns(
        arrangement.groups.map((group) => group.map(measure)),
        area,
      );
    case "explicit":
      return arrangement.items.map((item) => ({
        ...measure(item),
        xMm: item.xMm,
        yMm: item.yMm,
      }));
  }
}

function arrangeRows(rows: readonly (readonly SizedItem[])[], area: SizeMm): PlacedItem[] {
  const rowHeights = rows.map((row) => Math.max(...row.map((item) => item.heightMm)));
  const rowPositions = distributeAlongAxis(rowHeights, area.heightMm);

  return rows.flatMap((row, rowIndex) => {
    const itemPositions = distributeAlongAxis(
      row.map((item) => item.widthMm),
      area.widthMm,
    );
    const rowTop = rowPositions[rowIndex] ?? 0;
    const rowHeight = rowHeights[rowIndex] ?? 0;
    return row.map((item, itemIndex) => ({
      ...item,
      xMm: itemPositions[itemIndex] ?? 0,
      yMm: rowTop + (rowHeight - item.heightMm) / 2,
    }));
  });
}

function arrangeColumns(columns: readonly (readonly SizedItem[])[], area: SizeMm): PlacedItem[] {
  const columnWidths = columns.map((column) => Math.max(...column.map((item) => item.widthMm)));
  const columnPositions = distributeAlongAxis(columnWidths, area.widthMm);

  return columns.flatMap((column, columnIndex) => {
    const itemPositions = distributeAlongAxis(
      column.map((item) => item.heightMm),
      area.heightMm,
    );
    const columnLeft = columnPositions[columnIndex] ?? 0;
    const columnWidth = columnWidths[columnIndex] ?? 0;
    return column.map((item, itemIndex) => ({
      ...item,
      xMm: columnLeft + (columnWidth - item.widthMm) / 2,
      yMm: itemPositions[itemIndex] ?? 0,
    }));
  });
}
