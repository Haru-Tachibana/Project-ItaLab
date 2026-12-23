import type { BagDefinition } from "@/domain/bag";
import type { RectMm } from "@/domain/geometry";
import { bagDrawingBounds } from "@/domain/scene";
import type { PixelSize } from "./viewport";

/** Room around the bag in a saved picture. */
const PICTURE_MARGIN_MM = 24;

/** The part of the drawing a saved picture shows. */
export function pictureArea(bag: BagDefinition): RectMm {
  const bounds = bagDrawingBounds(bag);
  return {
    xMm: bounds.xMm - PICTURE_MARGIN_MM,
    yMm: bounds.yMm - PICTURE_MARGIN_MM,
    widthMm: bounds.widthMm + PICTURE_MARGIN_MM * 2,
    heightMm: bounds.heightMm + PICTURE_MARGIN_MM * 2,
  };
}

/** The picture's size when its longer side has the given length. */
export function pictureSize(bag: BagDefinition, longestSidePx: number): PixelSize {
  const { widthMm, heightMm } = pictureArea(bag);
  const pixelsPerMm = longestSidePx / Math.max(widthMm, heightMm);
  return {
    width: Math.round(widthMm * pixelsPerMm),
    height: Math.round(heightMm * pixelsPerMm),
  };
}
