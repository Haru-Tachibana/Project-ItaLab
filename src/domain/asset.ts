import type { PictureCrop } from "./crop";

export interface AssetMetadata {
  id: string;
  fileName: string;
  /** Size of the cropped picture. */
  widthPx: number;
  heightPx: number;
}

/**
 * A picture the user cropped and added. Designs refer to it by ID, so it can be reused anywhere.
 * The original is kept unchanged beside the cropped version.
 */
export interface Asset extends AssetMetadata {
  createdAt: number;
  originalImage: Blob;
  croppedImage: Blob;
  crop: PictureCrop;
}
