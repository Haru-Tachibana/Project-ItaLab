export interface AssetMetadata {
  id: string;
  fileName: string;
  mimeType: string;
  widthPx: number;
  heightPx: number;
  fileSizeBytes: number;
}

/** An uploaded picture. Designs refer to it by ID, so one picture can be reused anywhere. */
export interface Asset extends AssetMetadata {
  originalImage: Blob;
}
