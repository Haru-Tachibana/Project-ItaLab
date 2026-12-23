import type { ContentBySlot } from "@/domain/assignment";
import type { MerchandiseSlot } from "@/domain/layout";
import {
  MerchandiseRenderer,
  type SlotDragHandler,
  type SlotDropHandler,
} from "./MerchandiseRenderer";
import { SelectionOutline } from "./SelectionOutline";

export type ImagesByAssetId = Readonly<Record<string, HTMLImageElement>>;

interface LayoutRendererProps {
  slots: readonly MerchandiseSlot[];
  content: ContentBySlot;
  images: ImagesByAssetId;
  showEmptySlots: boolean;
  activeSlotId?: string;
  onSelectSlot?: (slotId: string) => void;
  /** Items can be dragged when both of these are given. */
  onDragSlot?: SlotDragHandler;
  onDropSlot?: SlotDropHandler;
  /** Turned off for a moment while two fingers move the view instead. */
  isDragEnabled?: boolean;
}

/** Draws every slot of a layout in panel millimetres. Later slots sit on top. */
export function LayoutRenderer(props: LayoutRendererProps) {
  const { slots, content, images, showEmptySlots, activeSlotId } = props;
  const { onSelectSlot, onDragSlot, onDropSlot, isDragEnabled = true } = props;
  const activeSlot = slots.find((slot) => slot.id === activeSlotId);
  return (
    <>
      {slots.map((slot) => {
        const slotContent = content[slot.id];
        return (
          <MerchandiseRenderer
            key={slot.id}
            slot={slot}
            content={slotContent}
            image={slotContent && images[slotContent.assetId]}
            showWhenEmpty={showEmptySlots}
            onSelect={onSelectSlot}
            onDrag={onDragSlot}
            onDrop={onDropSlot}
            isDragEnabled={isDragEnabled}
          />
        );
      })}
      {activeSlot && <SelectionOutline slot={activeSlot} />}
    </>
  );
}
