import { checkCompatibility, type Compatibility } from "./compatibility";
import type { LayoutTemplate, MerchandiseSlot } from "./layout";
import type { MerchandiseCategory, Orientation } from "./merchandise";
import type { DisplayPanelDefinition } from "./panel";

export type LayoutStyle = "uniform" | "mixed";
export type LayoutOrientation = Orientation | "both";

/** The facts about a layout that users browse and filter by. */
export interface LayoutSummary {
  template: LayoutTemplate;
  slots: readonly MerchandiseSlot[];
  categories: readonly MerchandiseCategory[];
  style: LayoutStyle;
  /** Null when every item is as wide as it is tall. */
  orientation: LayoutOrientation | null;
  compatibility: Compatibility;
}

export const SLOT_COUNT_RANGES = [
  { id: "few", min: 1, max: 4 },
  { id: "some", min: 5, max: 9 },
  { id: "many", min: 10, max: 19 },
  { id: "most", min: 20, max: Number.POSITIVE_INFINITY },
] as const;
export type SlotCountRangeId = (typeof SLOT_COUNT_RANGES)[number]["id"];

export interface LayoutFilters {
  category: MerchandiseCategory | "all";
  slotCount: SlotCountRangeId | "all";
  style: LayoutStyle | "all";
  orientation: LayoutOrientation | "all";
}

export const NO_LAYOUT_FILTERS: LayoutFilters = {
  category: "all",
  slotCount: "all",
  style: "all",
  orientation: "all",
};

export function summariseLayout(
  template: LayoutTemplate,
  slots: readonly MerchandiseSlot[],
  panel: DisplayPanelDefinition,
): LayoutSummary {
  return {
    template,
    slots,
    categories: [...new Set(slots.map((slot) => slot.category))],
    style: template.arrangement.type === "grid" ? "uniform" : "mixed",
    orientation: layoutOrientation(slots),
    compatibility: checkCompatibility(panel, slots),
  };
}

function layoutOrientation(slots: readonly MerchandiseSlot[]): LayoutOrientation | null {
  const orientations = new Set(
    slots.filter((slot) => slot.widthMm !== slot.heightMm).map((slot) => slot.orientation),
  );
  if (orientations.size > 1) {
    return "both";
  }
  return [...orientations][0] ?? null;
}

export function matchesFilters(summary: LayoutSummary, filters: LayoutFilters): boolean {
  const range = SLOT_COUNT_RANGES.find((candidate) => candidate.id === filters.slotCount);
  const count = summary.slots.length;
  return (
    (filters.category === "all" || summary.categories.includes(filters.category)) &&
    (range === undefined || (count >= range.min && count <= range.max)) &&
    (filters.style === "all" || summary.style === filters.style) &&
    (filters.orientation === "all" || summary.orientation === filters.orientation)
  );
}
