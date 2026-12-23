import { useMemo } from "react";
import { bagRegistry } from "@/config/bags";
import { layoutRegistry, layoutsForPanel } from "@/config/layouts";
import { merchandiseRegistry } from "@/config/merchandise";
import { panelRegistry } from "@/config/panels";
import { nextEmptySlotId, type ContentBySlot } from "@/domain/assignment";
import { inStackingOrder, resolveInstance } from "@/domain/customArrangement";
import type {
  Design,
  FullPanelArtwork,
  LayoutMode,
  MerchandiseInstance,
  SlotContent,
} from "@/domain/design";
import { resolveLayout, type LayoutTemplate, type MerchandiseSlot } from "@/domain/layout";
import { summariseLayout, type LayoutSummary } from "@/domain/layoutSummary";
import { selectDesign, useDesignStore } from "./designStore";
import { useEditorStore } from "./editorStore";

interface PlacedMerchandise {
  slots: readonly MerchandiseSlot[];
  content: ContentBySlot;
}

export interface PredefinedLayout extends PlacedMerchandise {
  template: LayoutTemplate | null;
}

/**
 * What the display window shows. Items of a free arrangement take the form of slots, so choosing
 * pictures and drawing work alike in both modes.
 */
export interface CurrentLayout extends PredefinedLayout {
  mode: LayoutMode;
  artwork: FullPanelArtwork | null;
}

type LayoutSource = Pick<Design, "bagId" | "layout">;

/** Shared empty values keep their identity, so unchanged layouts do not redraw. */
const NOTHING_PLACED: PlacedMerchandise = { slots: [], content: {} };

/** Resolved once per template or item, so that editing one item redraws only that item. */
const slotsByTemplate = new WeakMap<LayoutTemplate, readonly MerchandiseSlot[]>();
const itemByInstance = new WeakMap<
  MerchandiseInstance,
  { slot: MerchandiseSlot; content: SlotContent | undefined }
>();

function slotsOf(template: LayoutTemplate): readonly MerchandiseSlot[] {
  const known = slotsByTemplate.get(template);
  if (known) {
    return known;
  }
  const slots = resolveLayout(
    template,
    panelRegistry.get(template.panelId),
    merchandiseRegistry.get,
  );
  slotsByTemplate.set(template, slots);
  return slots;
}

function itemOf(instance: MerchandiseInstance) {
  const known = itemByInstance.get(instance);
  if (known) {
    return known;
  }
  const item = {
    slot: resolveInstance(instance, merchandiseRegistry.get),
    content: instance.assetId === null ? undefined : { assetId: instance.assetId },
  };
  itemByInstance.set(instance, item);
  return item;
}

/** The predefined layout, whichever mode is active. An unknown template counts as none selected. */
function predefinedLayoutOf({ bagId, layout }: LayoutSource): PredefinedLayout {
  const arrangement = layout.predefinedByPanel[bagRegistry.get(bagId).panelId];
  if (!arrangement?.templateId || !layoutRegistry.has(arrangement.templateId)) {
    return { template: null, ...NOTHING_PLACED };
  }
  const template = layoutRegistry.get(arrangement.templateId);
  const content = arrangement.contentByTemplate[template.id] ?? NOTHING_PLACED.content;
  return { template, slots: slotsOf(template), content };
}

function customArrangementOf({ bagId, layout }: LayoutSource): PlacedMerchandise {
  const instances = layout.customByPanel[bagRegistry.get(bagId).panelId] ?? [];
  const items = inStackingOrder(instances)
    .filter((instance) => merchandiseRegistry.has(instance.definitionId))
    .map(itemOf);
  const content: ContentBySlot = {};
  for (const item of items) {
    if (item.content) {
      content[item.slot.id] = item.content;
    }
  }
  return { slots: items.map((item) => item.slot), content };
}

/** The layout of any design, in its active mode. */
export function layoutOf(source: LayoutSource): CurrentLayout {
  const { mode, fullPanel } = source.layout;
  switch (mode) {
    case "predefined":
      return { mode, artwork: null, ...predefinedLayoutOf(source) };
    case "custom":
      return { mode, artwork: null, template: null, ...customArrangementOf(source) };
    case "full-panel":
      return { mode, artwork: fullPanel, template: null, ...NOTHING_PLACED };
  }
}

/** The current layout outside React, for use in store actions. */
export function getCurrentLayout(): CurrentLayout {
  return layoutOf(selectDesign(useDesignStore.getState()));
}

function useLayoutSource(): LayoutSource {
  const bagId = useDesignStore((state) => selectDesign(state).bagId);
  const layout = useDesignStore((state) => selectDesign(state).layout);
  return useMemo(() => ({ bagId, layout }), [bagId, layout]);
}

export function useCurrentLayout(): CurrentLayout {
  const source = useLayoutSource();
  return useMemo(() => layoutOf(source), [source]);
}

export function usePredefinedLayout(): PredefinedLayout {
  const source = useLayoutSource();
  return useMemo(() => predefinedLayoutOf(source), [source]);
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
