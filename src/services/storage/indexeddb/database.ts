import Dexie, { type Table } from "dexie";
import type { AssetMetadata } from "@/domain/asset";
import type { PictureCrop } from "@/domain/crop";
import type { Design } from "@/domain/design";
import { StorageError } from "../StorageError";

/**
 * Pictures are stored as bytes. Safari cannot store Blobs in a private window, and bytes work
 * everywhere.
 */
export interface StoredImage {
  bytes: ArrayBuffer;
  type: string;
}

export interface AssetRecord extends AssetMetadata {
  createdAt: number;
  crop: PictureCrop;
  originalImage: StoredImage;
  croppedImage: StoredImage;
}

export interface DraftRecord {
  key: string;
  design: Design;
}

export interface ThumbnailRecord {
  designId: string;
  designUpdatedAt: number;
  image: StoredImage;
}

/**
 * Tables and indexes. When they change, add another version below and keep the old ones, so that
 * existing databases upgrade. Changes inside a design belong in domain/designMigrations.
 */
export class ItalabDatabase extends Dexie {
  declare designs: Table<Design, string>;
  declare drafts: Table<DraftRecord, string>;
  declare assets: Table<AssetRecord, string>;
  declare thumbnails: Table<ThumbnailRecord, string>;

  constructor(name = "italab") {
    super(name);
    this.version(1).stores({
      designs: "id, updatedAt",
      drafts: "key",
      assets: "id, createdAt",
      thumbnails: "designId",
    });
  }
}

export async function toStoredImage(blob: Blob): Promise<StoredImage> {
  return { bytes: await blob.arrayBuffer(), type: blob.type };
}

export function toBlob({ bytes, type }: StoredImage): Blob {
  return new Blob([bytes], { type });
}

function isQuotaError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  // Dexie wraps the browser's error when it aborts a transaction.
  return error.name === "QuotaExceededError" || ("inner" in error && isQuotaError(error.inner));
}

/** Runs a database operation and turns any failure into a StorageError. */
export async function withStorageErrors<T>(operation: () => PromiseLike<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw new StorageError(isQuotaError(error) ? "full" : "unavailable", error);
  }
}
