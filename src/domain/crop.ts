import type { CropSettings } from "./design";

export interface ImageSize {
  width: number;
  height: number;
}

/** The visible part of an image, in that image's own pixels. */
export interface SourceRect extends ImageSize {
  x: number;
  y: number;
}

export const DEFAULT_CROP: CropSettings = { centreX: 0.5, centreY: 0.5, zoom: 1 };

export const ZOOM_LIMITS = { min: 1, max: 5, step: 0.1 } as const;

/** Size of the visible part: the largest area of the target shape, reduced by the zoom. */
function visibleSize(image: ImageSize, targetAspect: number, zoom: number): ImageSize {
  const imageAspect = image.width / image.height;
  const largest =
    imageAspect > targetAspect
      ? { width: image.height * targetAspect, height: image.height }
      : { width: image.width, height: image.width / targetAspect };
  return { width: largest.width / zoom, height: largest.height / zoom };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Moves the centre just enough that the visible part stays within the image. */
export function clampCrop(
  crop: CropSettings,
  image: ImageSize,
  targetAspect: number,
): CropSettings {
  const zoom = clamp(crop.zoom, ZOOM_LIMITS.min, ZOOM_LIMITS.max);
  const visible = visibleSize(image, targetAspect, zoom);
  const halfWidth = visible.width / image.width / 2;
  const halfHeight = visible.height / image.height / 2;
  return {
    zoom,
    centreX: clamp(crop.centreX, halfWidth, 1 - halfWidth),
    centreY: clamp(crop.centreY, halfHeight, 1 - halfHeight),
  };
}

/** Works on an image of any resolution, so previews and exports crop identically. */
export function cropSourceRect(
  image: ImageSize,
  targetAspect: number,
  crop: CropSettings,
): SourceRect {
  const { centreX, centreY, zoom } = clampCrop(crop, image, targetAspect);
  const visible = visibleSize(image, targetAspect, zoom);
  return {
    x: centreX * image.width - visible.width / 2,
    y: centreY * image.height - visible.height / 2,
    ...visible,
  };
}
