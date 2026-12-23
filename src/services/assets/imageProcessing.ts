import { cropScale, type ImageSize, type PictureCrop } from "@/domain/crop";

/** Longest side of the copy shown in the crop window. */
const PREVIEW_LONGEST_SIDE_PX = 2400;
/** Longest side of a cropped picture. Enough to print the largest item at about 280 dpi. */
const CROPPED_LONGEST_SIDE_PX = 2000;
const ENCODING_QUALITY = 0.92;

/**
 * Decodes a picture. Browsers apply the photo's own rotation here, so the natural size and
 * everything drawn from the element are already upright. The caller owns the object URL in src.
 */
export async function loadImage(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
  return image;
}

/** Returns a smaller copy, or the same element when it is already small enough. */
export async function createPreview(original: HTMLImageElement): Promise<HTMLImageElement> {
  const longestSide = Math.max(original.naturalWidth, original.naturalHeight);
  if (longestSide <= PREVIEW_LONGEST_SIDE_PX) {
    return original;
  }
  const scale = PREVIEW_LONGEST_SIDE_PX / longestSide;
  const { canvas, context } = createCanvas(
    original.naturalWidth * scale,
    original.naturalHeight * scale,
  );
  context.drawImage(original, 0, 0, canvas.width, canvas.height);
  return loadImage(await encodeCanvas(canvas, "image/webp"));
}

/** Draws the part of the picture inside the frame. It never enlarges beyond the original pixels. */
export async function renderCrop(
  original: HTMLImageElement,
  crop: PictureCrop,
  frame: ImageSize,
  sourceType: string,
): Promise<Blob> {
  const size = { width: original.naturalWidth, height: original.naturalHeight };
  const frameUnitsPerPixel = cropScale(crop, size, frame);
  const longestFrameSide = Math.max(frame.width, frame.height);
  const outputPerFrameUnit = Math.min(
    1 / frameUnitsPerPixel,
    CROPPED_LONGEST_SIDE_PX / longestFrameSide,
  );
  const { canvas, context } = createCanvas(
    frame.width * outputPerFrameUnit,
    frame.height * outputPerFrameUnit,
  );

  const scale = frameUnitsPerPixel * outputPerFrameUnit;
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((crop.rotationDegrees * Math.PI) / 180);
  context.scale(scale, scale);
  context.translate(-crop.centreX * size.width, -crop.centreY * size.height);
  context.drawImage(original, 0, 0);

  // JPEG has no transparency, so other formats become WebP to keep theirs.
  return encodeCanvas(canvas, sourceType === "image/jpeg" ? "image/jpeg" : "image/webp");
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(Math.round(width), 1);
  canvas.height = Math.max(Math.round(height), 1);
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not available");
  }
  context.imageSmoothingQuality = "high";
  return { canvas, context };
}

/** Browsers that cannot write WebP produce PNG instead, which also keeps transparency. */
function encodeCanvas(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode image"))),
      type,
      ENCODING_QUALITY,
    );
  });
}
