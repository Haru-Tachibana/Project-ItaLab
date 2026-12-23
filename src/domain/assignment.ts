import { DEFAULT_CROP } from "./crop";
import type { SlotContent } from "./design";

export type ContentBySlot = Record<string, SlotContent>;

export function newSlotContent(assetId: string): SlotContent {
  return { assetId, crop: DEFAULT_CROP, quarterTurns: 0 };
}

/** Fills every slot in order. One image repeats throughout, and several take turns. */
export function fillSlots(slotIds: readonly string[], assetIds: readonly string[]): ContentBySlot {
  const content: ContentBySlot = {};
  slotIds.forEach((slotId, index) => {
    const assetId = assetIds[index % assetIds.length];
    if (assetId !== undefined) {
      content[slotId] = newSlotContent(assetId);
    }
  });
  return content;
}

export function withoutSlot(content: ContentBySlot, slotId: string): ContentBySlot {
  return Object.fromEntries(Object.entries(content).filter(([id]) => id !== slotId));
}

export function withoutAsset(content: ContentBySlot, assetId: string): ContentBySlot {
  return Object.fromEntries(Object.entries(content).filter(([, slot]) => slot.assetId !== assetId));
}

/** The first empty slot after the given one, wrapping around. Null when every slot is filled. */
export function nextEmptySlotId(
  slotIds: readonly string[],
  content: ContentBySlot,
  afterSlotId: string | null,
): string | null {
  const start = afterSlotId === null ? 0 : slotIds.indexOf(afterSlotId) + 1;
  const inOrder = [...slotIds.slice(start), ...slotIds.slice(0, start)];
  return inOrder.find((slotId) => content[slotId] === undefined) ?? null;
}
