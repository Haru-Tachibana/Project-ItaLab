import type { LayoutTemplate } from "@/domain/layout";
import { createRegistry } from "../registry";
import { BADGE_LAYOUTS } from "./badgeLayouts";
import { PAPER_LAYOUTS } from "./paperLayouts";

export const layoutRegistry = createRegistry<LayoutTemplate>("layout", [
  ...PAPER_LAYOUTS,
  ...BADGE_LAYOUTS,
]);

export function layoutsForPanel(panelId: string): LayoutTemplate[] {
  return layoutRegistry.all.filter((template) => template.panelId === panelId);
}
