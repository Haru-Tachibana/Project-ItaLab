import { useEffect } from "react";
import { create } from "zustand";
import { duplicateDesign, type Design } from "@/domain/design";
import { currentStrings, designName } from "@/i18n";
import { designRepository } from "@/services/storage";
import { storageFailureReason, type StorageFailureReason } from "@/services/storage/StorageError";
import { selectDesign, useDesignStore } from "./designStore";
import { useProjectStore } from "./projectStore";

/** The designs the user chose to keep. Every action reloads the list afterwards. */
interface LibraryStore {
  /** Null until the first load finishes. */
  designs: readonly Design[] | null;
  unreadableCount: number;
  failure: StorageFailureReason | null;
  refresh: () => Promise<void>;
  rename: (design: Design, name: string) => Promise<void>;
  duplicate: (design: Design) => Promise<void>;
  remove: (design: Design) => Promise<void>;
  /** Empties storage and starts afresh. Resolves to false when that was not possible. */
  removeEverything: () => Promise<boolean>;
}

const isOpen = (design: Design) => selectDesign(useDesignStore.getState()).id === design.id;

function copyNameOf(design: Design): string {
  const strings = currentStrings();
  return strings.designs.copyName(designName(design, strings));
}

export const useLibraryStore = create<LibraryStore>()((set, get) => {
  const refresh = async () => {
    try {
      // The open design may have changes that are still waiting for autosave.
      await useProjectStore.getState().saveNow();
      set({ ...(await designRepository.loadLibrary()), failure: null });
    } catch (error) {
      set({ designs: [], failure: storageFailureReason(error) });
    }
  };

  const change = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch (error) {
      set({ failure: storageFailureReason(error) });
      return;
    }
    await refresh();
  };

  return {
    designs: null,
    unreadableCount: 0,
    failure: null,
    refresh,
    rename: (design, name) =>
      change(() =>
        isOpen(design)
          ? useProjectStore.getState().addToLibrary(name)
          : designRepository.saveToLibrary({ ...design, name }),
      ),
    duplicate: (design) =>
      change(() =>
        designRepository.saveToLibrary(
          duplicateDesign(design, {
            id: crypto.randomUUID(),
            name: copyNameOf(design),
            now: Date.now(),
          }),
        ),
      ),
    remove: (design) =>
      change(async () => {
        // An open design would otherwise live on as the draft.
        if (isOpen(design)) {
          await useProjectStore.getState().startNew();
        }
        await designRepository.removeFromLibrary(design.id);
      }),
    removeEverything: async () => {
      await change(() => useProjectStore.getState().removeEverything());
      return get().failure === null;
    },
  };
});

/** Loads the library when a page that shows it opens. */
export function useLibrary(): LibraryStore {
  const library = useLibraryStore();
  const { refresh } = library;
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return library;
}
