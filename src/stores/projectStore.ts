import { create } from "zustand";
import type { Design } from "@/domain/design";
import { assetRepository, designRepository } from "@/services/storage";
import { requestPersistentStorage } from "@/services/storage/persistence";
import { storageFailureReason, type StorageFailureReason } from "@/services/storage/StorageError";
import { announceDraftChange, onDraftChangedElsewhere } from "@/services/storage/tabMessages";
import { useAssetStore } from "./assetStore";
import { createDefaultDesign, selectDesign, useDesignStore } from "./designStore";
import { useEditorStore } from "./editorStore";

export const AUTOSAVE_DELAY_MS = 750;
/** Pictures removed recently may still be needed, for example by undo in another tab. */
const UNUSED_PICTURE_GRACE_MS = 24 * 60 * 60 * 1000;

export type SaveState = "saved" | "unsaved" | "saving" | "failed";

/** The design being worked on and whether storage has it. */
interface ProjectStore {
  /** False until the previous draft has been looked up. Editing earlier could overwrite it. */
  isReady: boolean;
  /** False for a fresh design nobody has touched. Such a design is never stored. */
  hasStarted: boolean;
  isInLibrary: boolean;
  saveState: SaveState;
  failure: StorageFailureReason | null;
  wasDraftUnreadable: boolean;
  /** Restores the previous draft and begins autosaving. Call once, when the page loads. */
  start: () => Promise<void>;
  /** Stores pending changes immediately. Resolves to false when that was not possible. */
  saveNow: () => Promise<boolean>;
  /** Keeps pending changes when the page may be about to close. */
  saveBeforeLeaving: () => void;
  /** Adds the current design to the library, or stores its new name when it is already there. */
  addToLibrary: (name: string) => Promise<boolean>;
  /** Both keep the current design open when its latest changes cannot be stored. */
  open: (designId: string) => Promise<boolean>;
  startNew: () => Promise<boolean>;
  /** Deletes all stored work and opens a fresh design. Rejects when storage fails. */
  removeEverything: () => Promise<void>;
}

const currentDesign = () => selectDesign(useDesignStore.getState());

export const useProjectStore = create<ProjectStore>()((set, get) => {
  /** The version that storage holds. Any other current design has unsaved changes. */
  let storedDesign: Design = currentDesign();
  let autosaveTimer: ReturnType<typeof setTimeout> | undefined;
  let lastTask: Promise<unknown> = Promise.resolve();

  /** Runs storage work strictly in order, so an older version never replaces a newer one. */
  const inOrder = <T>(task: () => Promise<T>): Promise<T> => {
    const result = lastTask.then(task);
    lastTask = result.catch(() => undefined);
    return result;
  };

  /** Runs one write and records its outcome. The write resolves to the library membership. */
  const store = async (
    design: Design,
    write: (design: Design) => Promise<boolean>,
  ): Promise<boolean> => {
    set({ saveState: "saving" });
    try {
      const isInLibrary = await write(design);
      storedDesign = design;
      announceDraftChange();
      set({
        isInLibrary,
        failure: null,
        // The user may have continued editing while the write was running.
        saveState: currentDesign() === design ? "saved" : "unsaved",
      });
      return true;
    } catch (error) {
      set({ saveState: "failed", failure: storageFailureReason(error) });
      return false;
    }
  };

  const saveNow = () => {
    clearTimeout(autosaveTimer);
    return inOrder(async () => {
      const design = currentDesign();
      if (design === storedDesign) {
        set({ saveState: "saved", failure: null });
        return true;
      }
      return store(design, (latest) => designRepository.saveDraft(latest));
    });
  };

  const trackChange = () => {
    const design = currentDesign();
    clearTimeout(autosaveTimer);
    if (design === storedDesign) {
      // Undo returned to the stored version.
      set({ saveState: "saved" });
      return;
    }
    set({ hasStarted: true, saveState: "unsaved" });
    autosaveTimer = setTimeout(() => void saveNow(), AUTOSAVE_DELAY_MS);
  };

  /** Replaces the design in the editor with one that needs no saving. */
  const show = async (design: Design, state: { hasStarted: boolean; isInLibrary: boolean }) => {
    clearTimeout(autosaveTimer);
    storedDesign = design;
    useDesignStore.getState().load(design);
    useEditorStore.getState().reset();
    set({ ...state, saveState: "saved", failure: null });
    await useAssetStore.getState().loadPictures(design.assetIds);
  };

  const showNew = () => show(createDefaultDesign(), { hasStarted: false, isInLibrary: false });

  /**
   * Shows what another tab saved, so that this tab does not later overwrite it with an older
   * version. Changes made here and not saved yet are kept: they are the newest.
   */
  const followOtherTab = async () => {
    const known = storedDesign;
    if (currentDesign() !== known) {
      return;
    }
    const draft = await designRepository.loadDraft();
    if (draft === "unreadable" || currentDesign() !== known) {
      return;
    }
    if (draft !== "none") {
      await show(draft.design, { hasStarted: true, isInLibrary: draft.isInLibrary });
    } else if (get().hasStarted) {
      await showNew();
    }
  };

  const removeUnusedPictures = async () => {
    try {
      await assetRepository.removeUnused(Date.now() - UNUSED_PICTURE_GRACE_MS);
    } catch (error) {
      storageFailureReason(error);
    }
  };

  return {
    isReady: false,
    hasStarted: false,
    isInLibrary: false,
    saveState: "saved",
    failure: null,
    wasDraftUnreadable: false,

    start: async () => {
      try {
        const draft = await designRepository.loadDraft();
        if (draft === "unreadable") {
          set({ wasDraftUnreadable: true });
        } else if (draft !== "none") {
          await show(draft.design, { hasStarted: true, isInLibrary: draft.isInLibrary });
        }
      } catch (error) {
        set({ saveState: "failed", failure: storageFailureReason(error) });
      }
      useDesignStore.subscribe((state, previous) => {
        if (selectDesign(state) !== selectDesign(previous)) {
          trackChange();
        }
      });
      onDraftChangedElsewhere(() => void inOrder(followOtherTab).catch(storageFailureReason));
      set({ isReady: true });
      void removeUnusedPictures();
    },

    saveNow,

    saveBeforeLeaving: () => {
      const design = currentDesign();
      if (design !== storedDesign) {
        designRepository.keepDraftOnExit(design);
        void saveNow();
      }
    },

    addToLibrary: async (name) => {
      useDesignStore.getState().rename(name);
      clearTimeout(autosaveTimer);
      const isAdded = await inOrder(() =>
        store(currentDesign(), async (design) => {
          await designRepository.saveToLibrary(design);
          return designRepository.saveDraft(design);
        }),
      );
      if (isAdded) {
        set({ hasStarted: true });
        void requestPersistentStorage();
      }
      return isAdded;
    },

    open: async (designId) => {
      if (!(await get().saveNow())) {
        return false;
      }
      if (designId === currentDesign().id) {
        return true;
      }
      try {
        const design = await designRepository.find(designId);
        if (!design) {
          return false;
        }
        await inOrder(() => designRepository.saveDraft(design));
        announceDraftChange();
        await show(design, { hasStarted: true, isInLibrary: true });
        return true;
      } catch (error) {
        set({ failure: storageFailureReason(error) });
        return false;
      }
    },

    startNew: async () => {
      if (!(await get().saveNow())) {
        return false;
      }
      try {
        await inOrder(() => designRepository.clearDraft());
        announceDraftChange();
        await showNew();
        return true;
      } catch (error) {
        set({ failure: storageFailureReason(error) });
        return false;
      }
    },

    removeEverything: () =>
      inOrder(async () => {
        clearTimeout(autosaveTimer);
        await designRepository.removeEverything();
        announceDraftChange();
        await showNew();
      }),
  };
});

/** Whether the draft holds work that the user has not added to the library. */
export function isDraftWaiting({ hasStarted, isInLibrary }: ProjectStore): boolean {
  return hasStarted && !isInLibrary;
}
