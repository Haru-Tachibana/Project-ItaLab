import { z } from "zod";
import { SUPPORTED_IMAGE_TYPES } from "../assets/pictureFile";

/**
 * A backup is a zip file holding `manifest.json`, `design.json` and the pictures. Increase the
 * version when older applications could no longer read the result.
 */
export const ARCHIVE_FORMAT = "italab";
export const ARCHIVE_VERSION = 1;
export const ARCHIVE_EXTENSION = ".italab";
/** Applies to saving as well, so that every backup can also be opened. */
export const MAXIMUM_ARCHIVE_BYTES = 500 * 1024 * 1024;
export const MANIFEST_PATH = "manifest.json";
export const DESIGN_PATH = "design.json";

const imageEntrySchema = z.object({
  path: z.string(),
  type: z.enum(SUPPORTED_IMAGE_TYPES),
});

const pictureEntrySchema = z.object({
  id: z.string(),
  fileName: z.string(),
  widthPx: z.number().int().positive(),
  heightPx: z.number().int().positive(),
  crop: z.object({
    centreX: z.number(),
    centreY: z.number(),
    zoom: z.number().positive(),
    rotationDegrees: z.number(),
  }),
  original: imageEntrySchema,
  cropped: imageEntrySchema,
});

/** Read first, because everything else may change between versions. */
export const archiveVersionSchema = z.object({
  format: z.literal(ARCHIVE_FORMAT),
  version: z.number().int().positive(),
});

export const manifestSchema = archiveVersionSchema.extend({
  exportedAt: z.number(),
  pictures: z.array(pictureEntrySchema),
});

export type ArchiveManifest = z.infer<typeof manifestSchema>;
export type PictureEntry = z.infer<typeof pictureEntrySchema>;

export type ArchiveFailureReason = "not-a-backup" | "too-large" | "too-new" | "damaged";

export class ArchiveError extends Error {
  readonly reason: ArchiveFailureReason;

  constructor(reason: ArchiveFailureReason, cause?: unknown) {
    super(`Backup cannot be used: ${reason}`, { cause });
    this.name = "ArchiveError";
    this.reason = reason;
  }
}
