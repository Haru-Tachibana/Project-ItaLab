import { strToU8, zip, type AsyncZippable } from "fflate";
import type { Asset } from "@/domain/asset";
import type { Design } from "@/domain/design";
import type { IAssetRepository } from "../storage/interfaces/IAssetRepository";
import {
  ARCHIVE_FORMAT,
  ARCHIVE_VERSION,
  ArchiveError,
  DESIGN_PATH,
  MANIFEST_PATH,
  manifestSchema,
  MAXIMUM_ARCHIVE_BYTES,
} from "./archiveFormat";

export interface ArchiveResult {
  file: Blob;
  /** Pictures the design refers to that storage no longer has. */
  missingCount: number;
}

/** Kept free for the design, the manifest and the zip file's own records. */
const ROOM_FOR_DETAILS_BYTES = 5 * 1024 * 1024;

function zipFiles(files: AsyncZippable): Promise<Uint8Array<ArrayBuffer>> {
  return new Promise((resolve, reject) => {
    // Pictures are compressed already, so the files are only bundled.
    zip(files, { level: 0 }, (error, data) =>
      error ? reject(error) : resolve(data as Uint8Array<ArrayBuffer>),
    );
  });
}

async function readBytes(image: Blob): Promise<Uint8Array> {
  return new Uint8Array(await image.arrayBuffer());
}

function describePicture({ id, fileName, widthPx, heightPx, crop, ...images }: Asset) {
  return {
    id,
    fileName,
    widthPx,
    heightPx,
    crop,
    original: { path: `pictures/${id}/original`, type: images.originalImage.type },
    cropped: { path: `pictures/${id}/cropped`, type: images.croppedImage.type },
  };
}

/**
 * Bundles a design with its pictures and their originals, so it can be opened anywhere. Throws an
 * ArchiveError when the result would be too large to open again.
 */
export async function writeArchive(
  design: Design,
  repository: IAssetRepository,
): Promise<ArchiveResult> {
  const files: AsyncZippable = {};
  const pictures = [];
  let pictureBytes = 0;
  for (const assetId of design.assetIds) {
    const asset = await repository.find(assetId);
    if (asset) {
      pictureBytes += asset.originalImage.size + asset.croppedImage.size;
      if (pictureBytes > MAXIMUM_ARCHIVE_BYTES - ROOM_FOR_DETAILS_BYTES) {
        throw new ArchiveError("too-large");
      }
      const entry = describePicture(asset);
      files[entry.original.path] = await readBytes(asset.originalImage);
      files[entry.cropped.path] = await readBytes(asset.croppedImage);
      pictures.push(entry);
    }
  }
  const manifest = manifestSchema.parse({
    format: ARCHIVE_FORMAT,
    version: ARCHIVE_VERSION,
    exportedAt: Date.now(),
    pictures,
  });
  files[MANIFEST_PATH] = strToU8(JSON.stringify(manifest));
  files[DESIGN_PATH] = strToU8(JSON.stringify(design));
  return {
    file: new Blob([await zipFiles(files)], { type: "application/zip" }),
    missingCount: design.assetIds.length - pictures.length,
  };
}
