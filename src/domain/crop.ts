export interface ImageSize {
  width: number;
  height: number;
}

/** A point relative to the centre of the crop frame, in the frame's own units. */
export interface FramePoint {
  x: number;
  y: number;
}

/**
 * How a picture sits behind the crop frame. The centre is the point of the picture found at the
 * middle of the frame, as a share of its size, so a crop applies equally to any resolution.
 */
export interface PictureCrop {
  centreX: number;
  centreY: number;
  /** 1 is the smallest size that still covers the frame at the current rotation. */
  zoom: number;
  /** Clockwise, from -180 to 180. */
  rotationDegrees: number;
}

/** The visible part of a picture, in its own pixels. */
export interface SourceRect extends ImageSize {
  x: number;
  y: number;
}

export interface CropGesture {
  /** The part of the picture at `from` ends up at `to`. */
  from: FramePoint;
  to: FramePoint;
  scaleBy: number;
}

export const INITIAL_CROP: PictureCrop = {
  centreX: 0.5,
  centreY: 0.5,
  zoom: 1,
  rotationDegrees: 0,
};

export const ZOOM_LIMITS = { min: 1, max: 10, step: 0.1 } as const;
export const ROTATION_LIMITS = { min: -180, max: 180, step: 1 } as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function rotatePoint({ x, y }: FramePoint, degrees: number): FramePoint {
  const radians = (degrees * Math.PI) / 180;
  return {
    x: x * Math.cos(radians) - y * Math.sin(radians),
    y: x * Math.sin(radians) + y * Math.cos(radians),
  };
}

/** Keeps an angle within -180 to 180, so turning can continue in either direction. */
export function normaliseRotation(degrees: number): number {
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 && degrees > 0 ? 180 : wrapped;
}

/** Size of the frame as measured along the sides of the rotated picture. */
function frameAlongPicture(frame: ImageSize, rotationDegrees: number): ImageSize {
  const radians = (rotationDegrees * Math.PI) / 180;
  const cosine = Math.abs(Math.cos(radians));
  const sine = Math.abs(Math.sin(radians));
  return {
    width: frame.width * cosine + frame.height * sine,
    height: frame.width * sine + frame.height * cosine,
  };
}

/** Frame units per picture pixel. */
export function cropScale(crop: PictureCrop, image: ImageSize, frame: ImageSize): number {
  const needed = frameAlongPicture(frame, crop.rotationDegrees);
  return Math.max(needed.width / image.width, needed.height / image.height) * crop.zoom;
}

/** Limits the zoom and moves the picture just enough that it always covers the whole frame. */
export function clampCrop(crop: PictureCrop, image: ImageSize, frame: ImageSize): PictureCrop {
  const zoom = clamp(crop.zoom, ZOOM_LIMITS.min, ZOOM_LIMITS.max);
  const needed = frameAlongPicture(frame, crop.rotationDegrees);
  const scale = cropScale({ ...crop, zoom }, image, frame);
  // Rounding could push these past the middle, which would reverse the limits.
  const halfWidth = Math.min(needed.width / scale / image.width / 2, 0.5);
  const halfHeight = Math.min(needed.height / scale / image.height / 2, 0.5);
  return {
    ...crop,
    zoom,
    centreX: clamp(crop.centreX, halfWidth, 1 - halfWidth),
    centreY: clamp(crop.centreY, halfHeight, 1 - halfHeight),
  };
}

/** Applies a drag, pinch or wheel movement. The picture follows the fingers or pointer. */
export function applyCropGesture(
  crop: PictureCrop,
  image: ImageSize,
  frame: ImageSize,
  gesture: CropGesture,
): PictureCrop {
  const zoom = clamp(crop.zoom * gesture.scaleBy, ZOOM_LIMITS.min, ZOOM_LIMITS.max);
  const scaleBefore = cropScale(crop, image, frame);
  const scaleAfter = cropScale({ ...crop, zoom }, image, frame);
  const before = rotatePoint(gesture.from, -crop.rotationDegrees);
  const after = rotatePoint(gesture.to, -crop.rotationDegrees);
  const moved = {
    ...crop,
    zoom,
    centreX: crop.centreX + (before.x / scaleBefore - after.x / scaleAfter) / image.width,
    centreY: crop.centreY + (before.y / scaleBefore - after.y / scaleAfter) / image.height,
  };
  return clampCrop(moved, image, frame);
}

/** The largest centred part of a picture with the target shape. */
export function coverSourceRect(image: ImageSize, targetAspect: number): SourceRect {
  const isTooWide = image.width / image.height > targetAspect;
  const width = isTooWide ? image.height * targetAspect : image.width;
  const height = isTooWide ? image.height : image.width / targetAspect;
  return { x: (image.width - width) / 2, y: (image.height - height) / 2, width, height };
}
