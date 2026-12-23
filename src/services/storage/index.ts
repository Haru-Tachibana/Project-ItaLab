import type { IAssetRepository } from "./interfaces/IAssetRepository";
import { MemoryAssetRepository } from "./memory/MemoryAssetRepository";

/** The storage the application uses. Milestone 5 replaces this with IndexedDB. */
export const assetRepository: IAssetRepository = new MemoryAssetRepository();
