import { useEffect } from "react";
import { create } from "zustand";
import type { Design } from "@/domain/design";
import { currentStrings, designName } from "@/i18n";
import {
  ARCHIVE_EXTENSION,
  ArchiveError,
  type ArchiveFailureReason,
} from "@/services/archive/archiveFormat";
import { readArchive } from "@/services/archive/readArchive";
import { writeArchive } from "@/services/archive/writeArchive";
import { downloadFile, safeFileName } from "@/services/export/downloadFile";
import { assetRepository, designRepository } from "@/services/storage";
import { requestPersistentStorage } from "@/services/storage/persistence";
import {
  StorageError,
  storageFailureReason,
  type StorageFailureReason,
} from "@/services/storage/StorageError";
import { useLibraryStore } from "./libraryStore";

export type BackupOutcome =
  | { type: "saved"; missingCount: number }
  | { type: "opened"; name: string }
  | { type: "not-saved"; isTooLarge: boolean }
  | { type: "cannot-open"; reason: ArchiveFailureReason }
  | { type: "cannot-store"; reason: StorageFailureReason };

interface BackupStore {
  isBusy: boolean;
  /** What the last backup action led to, until the page showing it closes. */
  outcome: BackupOutcome | null;
  save: (design: Design) => Promise<void>;
  /** Adds the design in a backup to the library. The open design stays as it is. */
  open: (file: File) => Promise<void>;
  clearOutcome: () => void;
}

async function openBackup(file: File): Promise<BackupOutcome> {
  try {
    const { design, assets } = await readArchive(file);
    for (const asset of assets) {
      await assetRepository.save(asset);
    }
    // Last, so a design never appears without its pictures.
    await designRepository.saveToLibrary(design);
    return { type: "opened", name: design.name };
  } catch (error) {
    if (error instanceof StorageError) {
      return { type: "cannot-store", reason: storageFailureReason(error) };
    }
    console.error("Could not open a backup", error);
    return {
      type: "cannot-open",
      reason: error instanceof ArchiveError ? error.reason : "damaged",
    };
  }
}

async function saveBackup(design: Design): Promise<BackupOutcome> {
  try {
    const { file, missingCount } = await writeArchive(design, assetRepository);
    downloadFile(file, safeFileName(designName(design, currentStrings()), ARCHIVE_EXTENSION));
    return { type: "saved", missingCount };
  } catch (error) {
    console.error("Could not save a backup", error);
    return {
      type: "not-saved",
      isTooLarge: error instanceof ArchiveError && error.reason === "too-large",
    };
  }
}

export const useBackupStore = create<BackupStore>()((set, get) => {
  const run = async (action: () => Promise<BackupOutcome>) => {
    if (get().isBusy) {
      return;
    }
    set({ isBusy: true, outcome: null });
    const outcome = await action();
    set({ isBusy: false, outcome });
  };

  return {
    isBusy: false,
    outcome: null,
    save: (design) => run(() => saveBackup(design)),
    open: (file) =>
      run(async () => {
        const outcome = await openBackup(file);
        if (outcome.type === "opened") {
          await useLibraryStore.getState().refresh();
          void requestPersistentStorage();
        }
        return outcome;
      }),
    clearOutcome: () => set({ outcome: null }),
  };
});

/** The last outcome, forgotten when the page that shows it closes. */
export function useBackupOutcome(): BackupOutcome | null {
  const { outcome, clearOutcome } = useBackupStore();
  useEffect(() => clearOutcome, [clearOutcome]);
  return outcome;
}
