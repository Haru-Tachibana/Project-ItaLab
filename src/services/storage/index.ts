import { ItalabDatabase } from "./indexeddb/database";
import { IndexedDbAssetRepository } from "./indexeddb/IndexedDbAssetRepository";
import { IndexedDbDesignRepository } from "./indexeddb/IndexedDbDesignRepository";
import type { IAssetRepository } from "./interfaces/IAssetRepository";
import type { IDesignRepository } from "./interfaces/IDesignRepository";

const database = new ItalabDatabase();

/** The storage the application uses. Everything else depends only on the interfaces. */
export const assetRepository: IAssetRepository = new IndexedDbAssetRepository(database);
export const designRepository: IDesignRepository = new IndexedDbDesignRepository(database);
