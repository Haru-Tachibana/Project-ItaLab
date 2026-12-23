import type { SizeMm } from "@/domain/geometry";
import type { MerchandiseGeometry } from "@/domain/merchandise";
import { merchandisePath } from "@/domain/shapes";

interface ItemOutlineProps {
  geometry: MerchandiseGeometry;
  size: SizeMm;
  /**
   * The area the drawing shows, with the item in its middle. Outlines with the same frame appear
   * at the same scale. Without one, the item fills the drawing.
   */
  frame?: SizeMm;
  className: string;
}

/** Room for the outline's own thickness, in millimetres. */
const OUTLINE_MARGIN_MM = 3;

/** The shape of an item, without a picture. */
export function ItemOutline({ geometry, size, frame = size, className }: ItemOutlineProps) {
  const outline = merchandisePath(geometry, size);
  const width = frame.widthMm + OUTLINE_MARGIN_MM * 2;
  const height = frame.heightMm + OUTLINE_MARGIN_MM * 2;
  const left = (size.widthMm - width) / 2;
  const top = (size.heightMm - height) / 2;
  return (
    <svg viewBox={`${left} ${top} ${width} ${height}`} className={className} aria-hidden="true">
      <path
        d={outline.pathData}
        transform={`scale(${outline.scaleX} ${outline.scaleY})`}
        className="fill-canvas stroke-accent stroke-[1.5]"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
