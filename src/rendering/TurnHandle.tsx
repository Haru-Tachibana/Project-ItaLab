import type Konva from "konva";
import { use, useState } from "react";
import { Circle, Line } from "react-konva";
import type { PointMm } from "@/domain/geometry";
import type { MerchandiseSlot } from "@/domain/layout";
import { angleTowards, turnHandlePosition, type HandleSide } from "@/domain/turnHandle";
import { MarkColoursContext } from "./markColours";
import { SELECTION_HALO_COLOUR } from "./SelectionOutline";

interface TurnHandleProps {
  slot: MerchandiseSlot;
  /** Keeps the handle the same size on screen at every zoom. */
  pixelsPerMm: number;
  /** True when a point, in panel millimetres, can be seen and reached. */
  isInView: (point: PointMm) => boolean;
  /** Receives the angle the pointer asks for, and answers with the item as it may be. */
  onTurn: (slotId: string, degrees: number) => MerchandiseSlot;
  onTurnEnd: (slotId: string) => void;
}

const GAP_PX = 24;
const RADIUS_PX = 8;
const TOUCH_WIDTH_PX = 28;
const LINE_WIDTH_PX = 2;

/** A knob beside the selected item. Dragging it around turns the item. */
export function TurnHandle({ slot, pixelsPerMm, isInView, onTurn, onTurnEnd }: TurnHandleProps) {
  const { selection } = use(MarkColoursContext);
  // The handle must not change sides halfway through a turn.
  const [turningSide, setTurningSide] = useState<HandleSide | null>(null);
  const gapMm = GAP_PX / pixelsPerMm;
  const preferredSide = isInView(turnHandlePosition(slot, "top", gapMm)) ? "top" : "bottom";
  const side = turningSide ?? preferredSide;
  const handle = turnHandlePosition(slot, side, gapMm);
  const edge = turnHandlePosition(slot, side, 0);

  const placeAt = (node: Konva.Node, turned: MerchandiseSlot) => {
    const { xMm, yMm } = turnHandlePosition(turned, side, gapMm);
    node.position({ x: xMm, y: yMm });
  };
  const turn = ({ target }: Konva.KonvaEventObject<DragEvent>) => {
    const pointer = target.getParent()?.getRelativePointerPosition();
    if (pointer) {
      const degrees = angleTowards(slot, side, { xMm: pointer.x, yMm: pointer.y });
      placeAt(target, onTurn(slot.id, degrees));
    }
  };

  return (
    <>
      <Line
        points={[edge.xMm, edge.yMm, handle.xMm, handle.yMm]}
        stroke={selection}
        strokeWidth={LINE_WIDTH_PX / pixelsPerMm}
        listening={false}
      />
      <Circle
        name="turn-handle"
        x={handle.xMm}
        y={handle.yMm}
        radius={RADIUS_PX / pixelsPerMm}
        fill={selection}
        stroke={SELECTION_HALO_COLOUR}
        strokeWidth={LINE_WIDTH_PX / pixelsPerMm}
        hitStrokeWidth={TOUCH_WIDTH_PX / pixelsPerMm}
        draggable
        onDragStart={() => setTurningSide(side)}
        onDragMove={turn}
        onDragEnd={() => {
          setTurningSide(null);
          onTurnEnd(slot.id);
        }}
      />
    </>
  );
}
