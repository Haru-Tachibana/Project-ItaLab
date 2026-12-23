export const PICTURE_FORMATS = {
  png: { label: "PNG", mimeType: "image/png", extension: ".png", canBeTransparent: true },
  jpg: { label: "JPG", mimeType: "image/jpeg", extension: ".jpg", canBeTransparent: false },
} as const;
export type PictureFormat = keyof typeof PICTURE_FORMATS;

/**
 * Longest side of a saved picture. Safari on phones refuses canvases above 16.7 million pixels,
 * and a square of 4096 stays just within that.
 */
export const PICTURE_SIZES_PX = { standard: 2048, high: 4096 } as const;
export type PictureSize = keyof typeof PICTURE_SIZES_PX;
