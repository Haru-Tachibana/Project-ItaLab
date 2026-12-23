import type { Asset } from "@/domain/asset";

/** Every method rejects with a StorageError. */
export interface IAssetRepository {
  save: (asset: Asset) => Promise<void>;
  /** Resolves to null when no asset has this ID. */
  find: (assetId: string) => Promise<Asset | null>;
  /** Deletes assets created before the given time that no design or draft refers to. */
  removeUnused: (createdBefore: number) => Promise<void>;
}
