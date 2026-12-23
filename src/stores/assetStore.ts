import { useMemo } from "react";
import { create } from "zustand";
import type { ImageSize, PictureCrop } from "@/domain/crop";
import {
  closePicture,
  loadStoredPictures,
  openPicture,
  reopenPicture,
  releasePictures,
  saveCroppedPicture,
  type CroppedPicture,
  type PendingPicture,
  type PictureFailure,
} from "@/services/assets/pictureFile";
import { assetRepository } from "@/services/storage";
import { useDesignStore } from "./designStore";
import { placeNewPictures } from "./placeNewPictures";

interface AssetStore {
  /** Cropped pictures by ID. Originals stay in storage and never enter this store. */
  assets: Readonly<Record<string, CroppedPicture>>;
  /** Pictures waiting to be cropped. The first one is in the crop window. */
  pending: readonly PendingPicture[];
  /** How many pictures the current upload contained. */
  uploadTotal: number;
  /** Pictures from the current upload that have been cropped. */
  confirmedIds: readonly string[];
  isBusy: boolean;
  failures: readonly PictureFailure[];
  /** Pictures of the open design that storage no longer has. */
  missingCount: number;
  /** Loads the pictures of a design that was just opened and releases all others. */
  loadPictures: (assetIds: readonly string[]) => Promise<void>;
  openFiles: (files: readonly File[]) => Promise<void>;
  /** Opens the crop window again for the full-panel artwork. */
  recropArtwork: (assetId: string) => Promise<void>;
  confirmCrop: (crop: PictureCrop, frame: ImageSize) => Promise<void>;
  /** Skips the picture in the crop window without adding it. */
  skipPicture: () => void;
}

export const useAssetStore = create<AssetStore>()((set, get) => {
  /** Moves to the next picture. After the last one, the new pictures go onto the panel. */
  const advance = () => {
    const [finished, ...remaining] = get().pending;
    if (finished) {
      closePicture(finished);
    }
    set({ pending: remaining });
    if (remaining.length === 0 && get().confirmedIds.length > 0) {
      placeNewPictures(get().confirmedIds);
      set({ confirmedIds: [] });
    }
  };

  return {
    assets: {},
    pending: [],
    uploadTotal: 0,
    confirmedIds: [],
    isBusy: false,
    failures: [],
    missingCount: 0,

    loadPictures: async (assetIds) => {
      const previous = get().assets;
      const kept = Object.fromEntries(
        Object.entries(previous).filter(([id]) => assetIds.includes(id)),
      );
      const loaded = await loadStoredPictures(
        assetIds.filter((id) => !(id in kept)),
        assetRepository,
      );
      const assets = { ...kept, ...loaded };
      set({ assets, missingCount: assetIds.length - Object.keys(assets).length, failures: [] });
      releasePictures(Object.fromEntries(Object.entries(previous).filter(([id]) => !(id in kept))));
    },

    openFiles: async (files) => {
      set({ isBusy: true, failures: [] });
      const pending: PendingPicture[] = [];
      const failures: PictureFailure[] = [];
      // One at a time, so a large batch of photographs does not exhaust memory.
      for (const file of files) {
        const result = await openPicture(file);
        if (result.ok) {
          pending.push(result.value);
        } else {
          failures.push(result.failure);
        }
      }
      set({ isBusy: false, failures, pending, uploadTotal: pending.length, confirmedIds: [] });
    },

    recropArtwork: async (assetId) => {
      const asset = get().assets[assetId];
      if (!asset || get().isBusy) {
        return;
      }
      set({ isBusy: true, failures: [] });
      const result = await reopenPicture(asset.metadata, assetRepository);
      set({
        isBusy: false,
        failures: result.ok ? [] : [result.failure],
        pending: result.ok ? [result.value] : [],
        uploadTotal: 1,
        confirmedIds: [],
      });
    },

    confirmCrop: async (crop, frame) => {
      const picture = get().pending[0];
      if (!picture || get().isBusy) {
        return;
      }
      set({ isBusy: true });
      const result = await saveCroppedPicture(picture, crop, frame, assetRepository);
      set((state) =>
        result.ok
          ? {
              isBusy: false,
              assets: { ...state.assets, [picture.id]: result.value },
              confirmedIds: picture.recropOf
                ? state.confirmedIds
                : [...state.confirmedIds, picture.id],
            }
          : { isBusy: false, failures: [...state.failures, result.failure] },
      );
      if (result.ok && picture.recropOf) {
        useDesignStore.getState().replaceArtworkCrop(picture.id);
      }
      advance();
    },

    skipPicture: () => {
      if (!get().isBusy) {
        advance();
      }
    },
  };
});

/** Cropped pictures by asset ID, ready for the renderers. */
export function useAssetImages(): Readonly<Record<string, HTMLImageElement>> {
  const assets = useAssetStore((state) => state.assets);
  return useMemo(
    () => Object.fromEntries(Object.entries(assets).map(([id, asset]) => [id, asset.image])),
    [assets],
  );
}
