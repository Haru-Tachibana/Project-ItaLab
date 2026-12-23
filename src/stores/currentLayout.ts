import { useMemo } from "react";
import { bagRegistry } from "@/config/bags";
import { layoutRegistry, layoutsForPanel } from "@/config/layouts";
import { merchandiseRegistry } from "@/config/merchandise";
import { panelRegistry } from "@/config/panels";
import { nextEmptySlotId, type ContentBySlot } from "@/domain/assignment";
import type { Design } from "@/domain/design";
import { resolveLayout, type LayoutTemplate, type MerchandiseSlot } from "@/domain/layout";
import { summariseLayout, type LayoutSummary } from "@/domain/layoutSummary";
import { selectDesign, useDesignStore } from "./designStore";
import { useEditorStore } from "./editorStore";

export interface CurrentLayout {
  template: LayoutTemplate | null;
  slots: readonly MerchandiseSlot[];
  content: ContentBySlot;
}

/** Shared empty values keep their identity, so unchanged layouts do not redraw. */
const NO_CONTENT: ContentBySlot = {};
const NO_SLOTS: readonly MerchandiseSlot[] = [];

function currentArrangement(design: Design) {
  return design.layout.predefinedByPanel[bagRegistry.get(design.bagId).panelId];
}

function slotsOf(template: LayoutTemplate): MerchandiseSlot[] {
  return resolveLayout(template, panelRegistry.get(template.panelId), merchandiseRegistry.get);
}

/** The layout of any design. A template that no longer exists counts as none selected. */
export function layoutOf(design: Design): CurrentLayout {
  const arrangement = currentArrangement(design);
  if (!arrangement?.templateId || !layoutRegistry.has(arrangement.templateId)) {
    return { template: null, slots: NO_SLOTS, content: NO_CONTENT };
  }
  const template = layoutRegistry.get(arrangement.templateId);
  const content = arrangement.contentByTemplate[template.id] ?? NO_CONTENT;
  return { template, slots: slotsOf(template), content };
}

/** The current layout outside React, for use in store actions. */
export function getCurrentLayout(): CurrentLayout {
  return layoutOf(selectDesign(useDesignStore.getState()));
}

export function useCurrentLayout(): CurrentLayout {
  const templateId = useDesignStore(
    (state) => currentArrangement(selectDesign(state))?.templateId ?? null,
  );
  const content = useDesignStore((state) => {
    const arrangement = currentArrangement(selectDesign(state));
    return arrangement?.templateId
      ? (arrangement.contentByTemplate[arrangement.templateId] ?? NO_CONTENT)
      : NO_CONTENT;
  });
  const template =
    templateId && layoutRegistry.has(templateId) ? layoutRegistry.get(templateId) : null;
  const slots = useMemo(() => (template ? slotsOf(template) : NO_SLOTS), [template]);
  return { template, slots, content };
}

/** The slot being worked on: the picked one, otherwise the first that is empty. */
export function useActiveSlot({ slots, content }: CurrentLayout): MerchandiseSlot | null {
  const pickedSlotId = useEditorStore((state) => state.pickedSlotId);
  const picked = slots.find((slot) => slot.id === pickedSlotId);
  if (picked) {
    return picked;
  }
  const emptySlotId = nextEmptySlotId(
    slots.map((slot) => slot.id),
    content,
    null,
  );
  return slots.find((slot) => slot.id === emptySlotId) ?? slots[0] ?? null;
}

export function useAvailableLayouts(): LayoutSummary[] {
  const panelId = useDesignStore((state) => bagRegistry.get(selectDesign(state).bagId).panelId);
  return useMemo(() => {
    const panel = panelRegistry.get(panelId);
    return layoutsForPanel(panelId).map((template) =>
      summariseLayout(template, slotsOf(template), panel),
    );
  }, [panelId]);
}
