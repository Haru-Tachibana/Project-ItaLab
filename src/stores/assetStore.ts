import { useMemo } from "react";
import { create } from "zustand";
import type { AssetMetadata } from "@/domain/asset";
import { importImage, type ImportFailureReason } from "@/services/assets/importImage";
import { assetRepository } from "@/services/storage";
import { useDesignStore } from "./designStore";

export interface LoadedAsset {
  metadata: AssetMetadata;
  /** A reduced copy for the screen. Originals stay in storage and never enter this store. */
  preview: HTMLImageElement;
}

export interface ImportFailure {
  fileName: string;
  reason: ImportFailureReason;
}

interface AssetStore {
  assets: Readonly<Record<string, LoadedAsset>>;
  isImporting: boolean;
  failures: readonly ImportFailure[];
  importFiles: (files: readonly File[]) => Promise<void>;
}

export const useAssetStore = create<AssetStore>()((set) => ({
  assets: {},
  isImporting: false,
  failures: [],
  importFiles: async (files) => {
    set({ isImporting: true, failures: [] });
    const imported: LoadedAsset[] = [];
    const failures: ImportFailure[] = [];

    // One at a time, so a large batch of photographs does not exhaust memory.
    for (const file of files) {
      const result = await importImage(file, assetRepository);
      if (result.ok) {
        imported.push({ metadata: result.metadata, preview: result.preview });
      } else {
        failures.push({ fileName: result.fileName, reason: result.reason });
      }
    }

    set((state) => ({
      isImporting: false,
      failures,
      assets: {
        ...state.assets,
        ...Object.fromEntries(imported.map((asset) => [asset.metadata.id, asset])),
      },
    }));
    if (imported.length > 0) {
      useDesignStore.getState().addAssets(imported.map((asset) => asset.metadata.id));
    }
  },
}));

/** Screen-sized pictures by asset ID, ready for the renderers. */
export function useAssetImages(): Readonly<Record<string, HTMLImageElement>> {
  const assets = useAssetStore((state) => state.assets);
  return useMemo(
    () => Object.fromEntries(Object.entries(assets).map(([id, asset]) => [id, asset.preview])),
    [assets],
  );
}
