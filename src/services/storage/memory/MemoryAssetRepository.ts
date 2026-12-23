import type { Asset } from "@/domain/asset";
import type { IAssetRepository } from "../interfaces/IAssetRepository";

/** Keeps assets until the page closes. */
export class MemoryAssetRepository implements IAssetRepository {
  private readonly assets = new Map<string, Asset>();

  save(asset: Asset): Promise<void> {
    this.assets.set(asset.id, asset);
    return Promise.resolve();
  }

  find(assetId: string): Promise<Asset | null> {
    return Promise.resolve(this.assets.get(assetId) ?? null);
  }
}
