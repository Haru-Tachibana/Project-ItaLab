import type { Asset } from "@/domain/asset";

export interface IAssetRepository {
  save: (asset: Asset) => Promise<void>;
  /** Resolves to null when no asset has this ID. */
  find: (assetId: string) => Promise<Asset | null>;
}
