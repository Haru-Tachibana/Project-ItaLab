import type { Asset } from "@/domain/asset";
import type { IAssetRepository } from "../interfaces/IAssetRepository";
import { readStoredDesign } from "../readStoredDesign";
import { toBlob, toStoredImage, withStorageErrors, type ItalabDatabase } from "./database";

export class IndexedDbAssetRepository implements IAssetRepository {
  private readonly database: ItalabDatabase;

  constructor(database: ItalabDatabase) {
    this.database = database;
  }

  save(asset: Asset): Promise<void> {
    return withStorageErrors(async () => {
      // Converted first, because a transaction ends while it waits for anything else.
      const originalImage = await toStoredImage(asset.originalImage);
      const croppedImage = await toStoredImage(asset.croppedImage);
      await this.database.assets.put({ ...asset, originalImage, croppedImage });
    });
  }

  find(assetId: string): Promise<Asset | null> {
    return withStorageErrors(async () => {
      const record = await this.database.assets.get(assetId);
      return record
        ? {
            ...record,
            originalImage: toBlob(record.originalImage),
            croppedImage: toBlob(record.croppedImage),
          }
        : null;
    });
  }

  removeUnused(createdBefore: number): Promise<void> {
    const { assets, designs, drafts } = this.database;
    return withStorageErrors(() =>
      this.database.transaction("rw", assets, designs, drafts, async () => {
        const stored = [
          ...(await designs.toArray()),
          ...(await drafts.toArray()).map((draft) => draft.design),
        ];
        const readable = stored.map(readStoredDesign).filter((design) => design !== null);
        if (readable.length < stored.length) {
          // It is impossible to tell which pictures an unreadable design needs.
          return;
        }
        const usedIds = new Set(readable.flatMap((design) => design.assetIds));
        const oldIds = await assets.where("createdAt").below(createdBefore).primaryKeys();
        await assets.bulkDelete(oldIds.filter((id) => !usedIds.has(id)));
      }),
    );
  }
}
