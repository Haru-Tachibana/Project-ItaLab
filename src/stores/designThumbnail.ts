import { useEffect, useState } from "react";
import type { Design } from "@/domain/design";
import {
  loadStoredPictures,
  releasePictures,
  type CroppedPicture,
} from "@/services/assets/pictureFile";
import { assetRepository, designRepository } from "@/services/storage";
import { storageFailureReason } from "@/services/storage/StorageError";

type ThumbnailState =
  | { status: "loading" }
  | { status: "ready"; url: string }
  /** No current picture is stored, so one has to be drawn from these. */
  | { status: "stale"; pictures: Readonly<Record<string, CroppedPicture>> };

const LOADING: ThumbnailState = { status: "loading" };

async function findCurrentThumbnail(design: Design): Promise<Blob | null> {
  try {
    const stored = await designRepository.findThumbnail(design.id);
    return stored?.designUpdatedAt === design.updatedAt ? stored.image : null;
  } catch (error) {
    storageFailureReason(error);
    return null;
  }
}

async function loadThumbnail(design: Design): Promise<ThumbnailState> {
  const image = await findCurrentThumbnail(design);
  return image
    ? { status: "ready", url: URL.createObjectURL(image) }
    : {
        status: "stale",
        pictures: await loadStoredPictures(design.assetIds, assetRepository),
      };
}

function release(state: ThumbnailState): void {
  if (state.status === "ready") {
    URL.revokeObjectURL(state.url);
  } else if (state.status === "stale") {
    releasePictures(state.pictures);
  }
}

/**
 * The stored picture of a design. Pictures are drawn when a page first needs them rather than
 * during editing, so that autosave stays fast.
 */
export function useDesignThumbnail(design: Design): {
  thumbnail: ThumbnailState;
  storeThumbnail: (image: Blob) => void;
} {
  const [thumbnail, setThumbnail] = useState<ThumbnailState>(LOADING);
  const { id, updatedAt } = design;

  useEffect(() => {
    let isCurrent = true;
    void loadThumbnail(design).then((loaded) => {
      if (isCurrent) {
        setThumbnail(loaded);
      } else {
        release(loaded);
      }
    });
    return () => {
      isCurrent = false;
    };
    // A new name creates a new design object but leaves the picture valid.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, updatedAt]);

  useEffect(() => () => release(thumbnail), [thumbnail]);

  const storeThumbnail = (image: Blob) => {
    setThumbnail({ status: "ready", url: URL.createObjectURL(image) });
    designRepository
      .saveThumbnail({ designId: id, designUpdatedAt: updatedAt, image })
      // The picture is still shown. It is drawn again next time.
      .catch(storageFailureReason);
  };

  return { thumbnail, storeThumbnail };
}
