import type { RectMm } from "@/domain/geometry";

export interface PixelSize {
  width: number;
  height: number;
}

/** The only conversion between millimetres and pixels in the application. */
export interface Viewport {
  pixelsPerMm: number;
  offsetX: number;
  offsetY: number;
}

/** Fits a millimetre area inside a pixel box, centred and undistorted. */
export function fitViewport(area: RectMm, box: PixelSize, paddingPx = 0): Viewport {
  const availableWidth = Math.max(box.width - paddingPx * 2, 1);
  const availableHeight = Math.max(box.height - paddingPx * 2, 1);
  const pixelsPerMm = Math.min(availableWidth / area.widthMm, availableHeight / area.heightMm);
  return {
    pixelsPerMm,
    offsetX: (box.width - area.widthMm * pixelsPerMm) / 2 - area.xMm * pixelsPerMm,
    offsetY: (box.height - area.heightMm * pixelsPerMm) / 2 - area.yMm * pixelsPerMm,
  };
}
