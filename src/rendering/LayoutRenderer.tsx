import { useMemo } from "react";
import { Group, Shape } from "react-konva";
import type { ContentBySlot } from "@/domain/assignment";
import type { MerchandiseSlot } from "@/domain/layout";
import { createItemPath, MerchandiseRenderer } from "./MerchandiseRenderer";

export type ImagesByAssetId = Readonly<Record<string, HTMLImageElement>>;

interface LayoutRendererProps {
  slots: readonly MerchandiseSlot[];
  content: ContentBySlot;
  images: ImagesByAssetId;
  showEmptySlots: boolean;
  activeSlotId?: string;
  onSelectSlot?: (slotId: string) => void;
}

/** Draws every slot of a layout in panel millimetres. Later slots sit on top. */
export function LayoutRenderer(props: LayoutRendererProps) {
  const { slots, content, images, showEmptySlots, activeSlotId, onSelectSlot } = props;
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
          />
        );
      })}
      {activeSlot && <SelectionOutline slot={activeSlot} />}
    </>
  );
}

const OUTLINE_COLOUR = "#FF8BB0";
const OUTLINE_WIDTH_MM = 1.3;
const OUTLINE_HALO_WIDTH_MM = 2.8;

/** Drawn last, so the selection stays visible beneath overlapping items. */
function SelectionOutline({ slot }: { slot: MerchandiseSlot }) {
  const path = useMemo(() => createItemPath(slot.geometry, slot), [slot]);
  return (
    <Group x={slot.xMm} y={slot.yMm} listening={false}>
      <Shape
        sceneFunc={(konvaContext) => {
          const context = konvaContext._context;
          context.save();
          context.strokeStyle = "#FFFFFF";
          context.lineWidth = OUTLINE_HALO_WIDTH_MM;
          context.stroke(path);
          context.strokeStyle = OUTLINE_COLOUR;
          context.lineWidth = OUTLINE_WIDTH_MM;
          context.stroke(path);
          context.restore();
        }}
      />
    </Group>
  );
}
