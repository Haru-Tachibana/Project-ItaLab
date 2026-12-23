import type Konva from "konva";
import { memo, useMemo } from "react";
import { Group, Image as KonvaImage, Shape } from "react-konva";
import { cropSourceRect } from "@/domain/crop";
import type { SlotContent } from "@/domain/design";
import type { SizeMm } from "@/domain/geometry";
import type { MerchandiseSlot } from "@/domain/layout";
import type { MerchandiseGeometry } from "@/domain/merchandise";
import { merchandisePath } from "@/domain/shapes";

interface MerchandiseRendererProps {
  slot: MerchandiseSlot;
  content: SlotContent | undefined;
  image: HTMLImageElement | undefined;
  /** Draws a placeholder while the slot has no picture. */
  showWhenEmpty: boolean;
  onSelect?: (slotId: string) => void;
}

const EMPTY_FILL = "rgba(255, 253, 250, 0.86)";
const EMPTY_STROKE = "#8F8377";
const ITEM_EDGE = "rgba(0, 0, 0, 0.28)";
const EDGE_WIDTH_MM = 0.6;

export function createItemPath(geometry: MerchandiseGeometry, size: SizeMm): Path2D {
  const { pathData, scaleX, scaleY } = merchandisePath(geometry, size);
  const path = new Path2D();
  path.addPath(new Path2D(pathData), new DOMMatrix().scale(scaleX, scaleY));
  return path;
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
}: MerchandiseRendererProps) {
  const { widthMm, heightMm, geometry } = slot;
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
      context.fillStyle = EMPTY_FILL;
      context.fill(path);
    }
    context.strokeStyle = hasPicture ? ITEM_EDGE : EMPTY_STROKE;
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
  const select = onSelect ? () => onSelect(slot.id) : undefined;

  return (
    <Group x={slot.xMm} y={slot.yMm}>
      {hasPicture && (
        <Group clipFunc={() => [path]} listening={false}>
          <CroppedImage slot={slot} content={content} image={image} />
        </Group>
      )}
      <Shape
        sceneFunc={paintSurface}
        hitFunc={paintHitArea}
        listening={select !== undefined}
        onClick={select}
        onTap={select}
      />
    </Group>
  );
});

function CroppedImage({
  slot,
  content,
  image,
}: {
  slot: MerchandiseSlot;
  content: SlotContent;
  image: HTMLImageElement;
}) {
  const isSideways = content.quarterTurns % 2 === 1;
  const width = isSideways ? slot.heightMm : slot.widthMm;
  const height = isSideways ? slot.widthMm : slot.heightMm;
  const imageSize = { width: image.naturalWidth, height: image.naturalHeight };
  return (
    <KonvaImage
      image={image}
      crop={cropSourceRect(imageSize, width / height, content.crop)}
      x={slot.widthMm / 2}
      y={slot.heightMm / 2}
      offsetX={width / 2}
      offsetY={height / 2}
      width={width}
      height={height}
      rotation={content.quarterTurns * 90}
    />
  );
}
