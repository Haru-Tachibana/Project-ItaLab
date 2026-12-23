/** Longest side of the copy shown while editing. Export uses the original. */
const PREVIEW_LONGEST_SIDE_PX = 1400;
const PREVIEW_QUALITY = 0.9;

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
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(original.naturalWidth * scale);
  canvas.height = Math.round(original.naturalHeight * scale);
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not available");
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(original, 0, 0, canvas.width, canvas.height);
  return loadImage(await canvasToBlob(canvas));
}

/** WebP keeps transparency. Browsers that cannot write it produce PNG instead. */
function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode preview"))),
      "image/webp",
      PREVIEW_QUALITY,
    );
  });
}
