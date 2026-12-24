import type Konva from "konva";
import { memo, use, useMemo } from "react";
import { Group, Image as KonvaImage, Shape } from "react-konva";
import { coverSourceRect } from "@/domain/crop";
import type { SlotContent } from "@/domain/design";
import type { PointMm, SizeMm } from "@/domain/geometry";
import type { MerchandiseSlot } from "@/domain/layout";
import type { MerchandiseGeometry } from "@/domain/merchandise";
import { merchandisePath } from "@/domain/shapes";
import { MarkColoursContext } from "./markColours";

/** Receives where the pointer would take the item, and answers where it may go. */
export type SlotDragHandler = (slot: MerchandiseSlot, target: PointMm) => PointMm;
export type SlotDropHandler = (slot: MerchandiseSlot, position: PointMm) => void;

interface MerchandiseRendererProps {
  slot: MerchandiseSlot;
  content: SlotContent | undefined;
  image: HTMLImageElement | undefined;
  /** Draws a placeholder while the slot has no picture. */
  showWhenEmpty: boolean;
  onSelect?: (slotId: string) => void;
  onDrag?: SlotDragHandler;
  onDrop?: SlotDropHandler;
  isDragEnabled: boolean;
}

const ITEM_EDGE = "rgba(0, 0, 0, 0.28)";
const EDGE_WIDTH_MM = 0.6;

export function createItemPath(geometry: MerchandiseGeometry, size: SizeMm): Path2D {
  const { pathData, scaleX, scaleY } = merchandisePath(geometry, size);
  const path = new Path2D();
  path.addPath(new Path2D(pathData), new DOMMatrix().scale(scaleX, scaleY));
  return path;
}

/** Places an item so that it turns around its own centre. */
export function itemTransform(slot: MerchandiseSlot) {
  const offsetX = slot.widthMm / 2;
  const offsetY = slot.heightMm / 2;
  return {
    x: slot.xMm + offsetX,
    y: slot.yMm + offsetY,
    offsetX,
    offsetY,
    rotation: slot.rotationDegrees,
  };
}

function itemPosition(node: Konva.Node): PointMm {
  return { xMm: node.x() - node.offsetX(), yMm: node.y() - node.offsetY() };
}

/**
 * Draws one item of merchandise at its physical size. It knows nothing about bags, and it is
 * memoised so that changing one item does not redraw the others.
 */
export const MerchandiseRenderer = memo(function MerchandiseRenderer({
  slot,
  content,
  image,
  showWhenEmpty,
  onSelect,
  onDrag,
  onDrop,
  isDragEnabled,
}: MerchandiseRendererProps) {
  const { widthMm, heightMm, geometry } = slot;
  const { emptyFill, emptyStroke } = use(MarkColoursContext);
  const path = useMemo(
    () => createItemPath(geometry, { widthMm, heightMm }),
    [geometry, widthMm, heightMm],
  );
  const hasPicture = content !== undefined && image !== undefined;
  if (!hasPicture && !showWhenEmpty) {
    return null;
  }

  const paintSurface = (konvaContext: Konva.Context) => {
    const context = konvaContext._context;
    context.save();
    if (!hasPicture) {
      context.fillStyle = emptyFill;
      context.fill(path);
    }
    context.strokeStyle = hasPicture ? ITEM_EDGE : emptyStroke;
    context.lineWidth = EDGE_WIDTH_MM;
    context.stroke(path);
    context.restore();
  };
  // Clicks follow the item's real outline, so overlapping round badges stay easy to pick.
  const paintHitArea = (konvaContext: Konva.Context, shape: Konva.Shape) => {
    const context = konvaContext._context;
    context.fillStyle = shape.colorKey;
    context.fill(path);
  };
  const isDraggable = isDragEnabled && onDrag !== undefined && onDrop !== undefined;
  const select = onSelect ? () => onSelect(slot.id) : undefined;

  return (
    <Group
      {...itemTransform(slot)}
      draggable={isDraggable}
      onDragStart={select}
      onDragMove={(event) => {
        const allowed = onDrag?.(slot, itemPosition(event.target));
        if (allowed) {
          const { x, y } = itemTransform({ ...slot, ...allowed });
          event.target.position({ x, y });
        }
      }}
      onDragEnd={(event) => onDrop?.(slot, itemPosition(event.target))}
    >
      {hasPicture && (
        <Group clipFunc={() => [path]} listening={false}>
          <KonvaImage
            image={image}
            crop={coverSourceRect(
              { width: image.naturalWidth, height: image.naturalHeight },
              widthMm / heightMm,
            )}
            width={widthMm}
            height={heightMm}
          />
        </Group>
      )}
      <Shape
        sceneFunc={paintSurface}
        hitFunc={paintHitArea}
        listening={select !== undefined}
        // A finger on an item that stays put should still scroll the page.
        preventDefault={isDraggable}
        onClick={select}
        onTap={select}
      />
    </Group>
  );
});
