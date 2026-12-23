import { useMemo } from "react";
import { Group, Shape } from "react-konva";
import type { MerchandiseSlot } from "@/domain/layout";
import { createItemPath, itemTransform } from "./MerchandiseRenderer";

export const SELECTION_COLOUR = "#FF8BB0";
export const SELECTION_HALO_COLOUR = "#FFFFFF";
const OUTLINE_WIDTH_MM = 1.3;
const OUTLINE_HALO_WIDTH_MM = 2.8;

/** Drawn after all items, so the selection stays visible beneath overlapping ones. */
export function SelectionOutline({ slot }: { slot: MerchandiseSlot }) {
  const path = useMemo(() => createItemPath(slot.geometry, slot), [slot]);
  return (
    <Group {...itemTransform(slot)} listening={false}>
      <Shape
        sceneFunc={(konvaContext) => {
          const context = konvaContext._context;
          context.save();
          context.strokeStyle = SELECTION_HALO_COLOUR;
          context.lineWidth = OUTLINE_HALO_WIDTH_MM;
          context.stroke(path);
          context.strokeStyle = SELECTION_COLOUR;
          context.lineWidth = OUTLINE_WIDTH_MM;
          context.stroke(path);
          context.restore();
        }}
      />
    </Group>
  );
}
