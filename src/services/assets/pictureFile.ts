import type { AssetMetadata } from "@/domain/asset";
import type { ImageSize, PictureCrop } from "@/domain/crop";
import type { IAssetRepository } from "../storage/interfaces/IAssetRepository";
import { createPreview, loadImage, renderCrop } from "./imageProcessing";

export const SUPPORTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

const BYTES_PER_MEGABYTE = 1024 * 1024;
export const MAXIMUM_IMAGE_MEGABYTES = 40;

export type PictureFailureReason =
  "unsupported-type" | "too-large" | "cannot-decode" | "cannot-store";

export interface PictureFailure {
  fileName: string;
  reason: PictureFailureReason;
}

/** An opened file that is waiting to be cropped. */
export interface PendingPicture {
  id: string;
  file: File;
  /** A reduced copy for the crop window. The final crop is cut from the file itself. */
  preview: HTMLImageElement;
  /** Set when a picture already in the design is being cropped again. */
  recropOf?: PreviousCrop;
}

export interface PreviousCrop {
  assetId: string;
  crop: PictureCrop;
  /** Width divided by height. The crop only makes sense in a frame of this shape. */
  aspectRatio: number;
}

export interface CroppedPicture {
  metadata: AssetMetadata;
  image: HTMLImageElement;
}

export type PictureResult<T> = { ok: true; value: T } | { ok: false; failure: PictureFailure };

/** Reasons to refuse a file before trying to open it. */
export function checkImageFile(file: File): PictureFailureReason | null {
  if (!SUPPORTED_IMAGE_TYPES.some((type) => type === file.type)) {
    return "unsupported-type";
  }
  if (file.size > MAXIMUM_IMAGE_MEGABYTES * BYTES_PER_MEGABYTE) {
    return "too-large";
  }
  return null;
}

function failed(file: File, reason: PictureFailureReason): { ok: false; failure: PictureFailure } {
  return { ok: false, failure: { fileName: file.name, reason } };
}

export async function openPicture(file: File): Promise<PictureResult<PendingPicture>> {
  const refusal = checkImageFile(file);
  if (refusal) {
    return failed(file, refusal);
  }
  try {
    const original = await loadImage(file);
    const preview = await createPreview(original);
    if (preview !== original) {
      URL.revokeObjectURL(original.src);
    }
    return { ok: true, value: { id: crypto.randomUUID(), file, preview } };
  } catch (error) {
    console.error("Could not open image", error);
    return failed(file, "cannot-decode");
  }
}

/** Reopens the original of a stored picture, so that it can be cropped differently. */
export async function reopenPicture(
  picture: AssetMetadata,
  repository: IAssetRepository,
): Promise<PictureResult<PendingPicture>> {
  const cannotOpen = {
    ok: false,
    failure: { fileName: picture.fileName, reason: "cannot-decode" },
  } as const;
  try {
    const asset = await repository.find(picture.id);
    if (!asset) {
      return cannotOpen;
    }
    const { originalImage, crop, fileName } = asset;
    const opened = await openPicture(
      new File([originalImage], fileName, { type: originalImage.type }),
    );
    return opened.ok
      ? {
          ok: true,
          value: {
            ...opened.value,
            recropOf: {
              assetId: asset.id,
              crop,
              aspectRatio: asset.widthPx / asset.heightPx,
            },
          },
        }
      : opened;
  } catch (error) {
    console.error("Could not reopen a stored picture", error);
    return cannotOpen;
  }
}

export function closePicture(picture: PendingPicture): void {
  URL.revokeObjectURL(picture.preview.src);
}

/** Cuts the picture at full quality and stores it together with its original. */
export async function saveCroppedPicture(
  picture: PendingPicture,
  crop: PictureCrop,
  frame: ImageSize,
  repository: IAssetRepository,
): Promise<PictureResult<CroppedPicture>> {
  const { file, id } = picture;
  let croppedImage: Blob;
  let image: HTMLImageElement;
  try {
    const original = await loadImage(file);
    croppedImage = await renderCrop(original, crop, frame, file.type);
    URL.revokeObjectURL(original.src);
    image = await loadImage(croppedImage);
  } catch (error) {
    console.error("Could not crop image", error);
    return failed(file, "cannot-decode");
  }

  const metadata: AssetMetadata = {
    id,
    fileName: file.name,
    widthPx: image.naturalWidth,
    heightPx: image.naturalHeight,
  };
  try {
    await repository.save({
      ...metadata,
      createdAt: Date.now(),
      originalImage: file,
      croppedImage,
      crop,
    });
  } catch (error) {
    console.error("Could not store image", error);
    URL.revokeObjectURL(image.src);
    return failed(file, "cannot-store");
  }
  return { ok: true, value: { metadata, image } };
}

/** Loads the cropped pictures with these IDs. Any that are missing or damaged are left out. */
export async function loadStoredPictures(
  assetIds: readonly string[],
  repository: IAssetRepository,
): Promise<Record<string, CroppedPicture>> {
  const pictures: Record<string, CroppedPicture> = {};
  // One at a time, because each record also carries its full-size original.
  for (const assetId of assetIds) {
    try {
      const asset = await repository.find(assetId);
      if (asset) {
        const { id, fileName, widthPx, heightPx } = asset;
        const image = await loadImage(asset.croppedImage);
        pictures[assetId] = { metadata: { id, fileName, widthPx, heightPx }, image };
      }
    } catch (error) {
      console.error("Could not load a stored picture", error);
    }
  }
  return pictures;
}

export function releasePictures(pictures: Readonly<Record<string, CroppedPicture>>): void {
  Object.values(pictures).forEach(({ image }) => URL.revokeObjectURL(image.src));
}
