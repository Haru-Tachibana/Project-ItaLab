import { strFromU8, unzip, type Unzipped } from "fflate";
import type { Asset } from "@/domain/asset";
import { DESIGN_SCHEMA_VERSION, type Design } from "@/domain/design";
import { withPictureIds } from "@/domain/pictureUse";
import { loadImage } from "../assets/imageProcessing";
import { MAXIMUM_IMAGE_MEGABYTES } from "../assets/pictureFile";
import { readStoredDesign } from "../storage/readStoredDesign";
import {
  ARCHIVE_VERSION,
  ArchiveError,
  archiveVersionSchema,
  DESIGN_PATH,
  MANIFEST_PATH,
  manifestSchema,
  MAXIMUM_ARCHIVE_BYTES,
  type ArchiveManifest,
  type PictureEntry,
} from "./archiveFormat";

const MAXIMUM_IMAGE_BYTES = MAXIMUM_IMAGE_MEGABYTES * 1024 * 1024;

export interface OpenedArchive {
  design: Design;
  assets: Asset[];
}

/** Checks the sizes a zip file declares before unpacking anything, so it cannot fill memory. */
async function unpack(file: Blob): Promise<Unzipped> {
  if (file.size > MAXIMUM_ARCHIVE_BYTES) {
    throw new ArchiveError("too-large");
  }
  const packed = new Uint8Array(await file.arrayBuffer());
  let totalBytes = 0;
  let isTooLarge = false;
  const files = await new Promise<Unzipped>((resolve, reject) => {
    const filter = ({ originalSize }: { originalSize: number }) => {
      totalBytes += originalSize;
      isTooLarge ||= totalBytes > MAXIMUM_ARCHIVE_BYTES || originalSize > MAXIMUM_IMAGE_BYTES;
      return !isTooLarge;
    };
    unzip(packed, { filter }, (error, data) =>
      error ? reject(new ArchiveError("not-a-backup", error)) : resolve(data),
    );
  });
  if (isTooLarge) {
    throw new ArchiveError("too-large");
  }
  return files;
}

function readJson(files: Unzipped, path: string): unknown {
  const bytes = files[path];
  if (!bytes) {
    throw new ArchiveError(path === MANIFEST_PATH ? "not-a-backup" : "damaged");
  }
  try {
    return JSON.parse(strFromU8(bytes));
  } catch (error) {
    throw new ArchiveError("damaged", error);
  }
}

function readManifest(files: Unzipped): ArchiveManifest {
  const stored = readJson(files, MANIFEST_PATH);
  const version = archiveVersionSchema.safeParse(stored);
  if (!version.success) {
    throw new ArchiveError("not-a-backup", version.error);
  }
  if (version.data.version > ARCHIVE_VERSION) {
    throw new ArchiveError("too-new");
  }
  const manifest = manifestSchema.safeParse(stored);
  if (!manifest.success) {
    throw new ArchiveError("damaged", manifest.error);
  }
  return manifest.data;
}

function readDesign(files: Unzipped): Design {
  const stored = readJson(files, DESIGN_PATH);
  const isTooNew =
    typeof stored === "object" &&
    stored !== null &&
    "schemaVersion" in stored &&
    Number(stored.schemaVersion) > DESIGN_SCHEMA_VERSION;
  if (isTooNew) {
    throw new ArchiveError("too-new");
  }
  const design = readStoredDesign(stored);
  if (!design) {
    throw new ArchiveError("damaged");
  }
  return design;
}

/** Opens an image to prove that it is one, whatever the file claims. */
async function readImage(files: Unzipped, entry: PictureEntry["original"]): Promise<Blob> {
  const bytes = files[entry.path];
  if (!bytes) {
    throw new ArchiveError("damaged");
  }
  const blob = new Blob([bytes as Uint8Array<ArrayBuffer>], { type: entry.type });
  try {
    const image = await loadImage(blob);
    URL.revokeObjectURL(image.src);
  } catch (error) {
    throw new ArchiveError("damaged", error);
  }
  return blob;
}

/**
 * Reads a backup. The design and its pictures get new IDs, so opening one never replaces anything
 * that is already stored. Throws an ArchiveError when the file cannot be used.
 */
export async function readArchive(file: Blob): Promise<OpenedArchive> {
  const files = await unpack(file);
  const manifest = readManifest(files);
  const design = readDesign(files);

  const now = Date.now();
  const newIds = new Map<string, string>();
  const assets: Asset[] = [];
  for (const picture of manifest.pictures) {
    const { fileName, widthPx, heightPx, crop } = picture;
    const id = crypto.randomUUID();
    newIds.set(picture.id, id);
    assets.push({
      id,
      fileName,
      widthPx,
      heightPx,
      crop,
      // Counts as new. Otherwise the clean-up of unused pictures could remove it.
      createdAt: now,
      originalImage: await readImage(files, picture.original),
      croppedImage: await readImage(files, picture.cropped),
    });
  }
  return {
    design: {
      ...withPictureIds(design, (assetId) => newIds.get(assetId) ?? null),
      id: crypto.randomUUID(),
      updatedAt: now,
    },
    assets,
  };
}
