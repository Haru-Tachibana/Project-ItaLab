import type { Asset, AssetMetadata } from "@/domain/asset";
import type { IAssetRepository } from "../storage/interfaces/IAssetRepository";
import { createPreview, loadImage } from "./imageLoading";

export const SUPPORTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

const BYTES_PER_MEGABYTE = 1024 * 1024;
export const MAXIMUM_IMAGE_MEGABYTES = 40;

export type ImportFailureReason =
  "unsupported-type" | "too-large" | "cannot-decode" | "cannot-store";

export type ImportResult =
  | { ok: true; metadata: AssetMetadata; preview: HTMLImageElement }
  | { ok: false; fileName: string; reason: ImportFailureReason };

/** Reasons to refuse a file before trying to open it. */
export function checkImageFile(file: File): ImportFailureReason | null {
  if (!SUPPORTED_IMAGE_TYPES.some((type) => type === file.type)) {
    return "unsupported-type";
  }
  if (file.size > MAXIMUM_IMAGE_MEGABYTES * BYTES_PER_MEGABYTE) {
    return "too-large";
  }
  return null;
}

/** Validates, measures and stores one picture. The original file is kept unchanged. */
export async function importImage(file: File, repository: IAssetRepository): Promise<ImportResult> {
  const fail = (reason: ImportFailureReason): ImportResult => ({
    ok: false,
    fileName: file.name,
    reason,
  });

  const refusal = checkImageFile(file);
  if (refusal) {
    return fail(refusal);
  }

  let original: HTMLImageElement;
  let preview: HTMLImageElement;
  try {
    original = await loadImage(file);
    preview = await createPreview(original);
  } catch (error) {
    console.error("Could not decode image", error);
    return fail("cannot-decode");
  }

  const metadata: AssetMetadata = {
    id: crypto.randomUUID(),
    fileName: file.name,
    mimeType: file.type,
    widthPx: original.naturalWidth,
    heightPx: original.naturalHeight,
    fileSizeBytes: file.size,
  };
  if (preview !== original) {
    URL.revokeObjectURL(original.src);
  }

  const asset: Asset = { ...metadata, originalImage: file };
  try {
    await repository.save(asset);
  } catch (error) {
    console.error("Could not store image", error);
    URL.revokeObjectURL(preview.src);
    return fail("cannot-store");
  }
  return { ok: true, metadata, preview };
}
