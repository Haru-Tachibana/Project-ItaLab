import { create } from "zustand";

export const ASSIGNMENT_MODES = ["individual", "repeat", "mixed"] as const;
export type AssignmentMode = (typeof ASSIGNMENT_MODES)[number];

/** Temporary interface state. It is not part of the design, so it is neither saved nor undone. */
interface EditorStore {
  assignmentMode: AssignmentMode;
  /** The slot the user picked. It may not exist in the current layout. */
  pickedSlotId: string | null;
  /** Pictures chosen for a mixed fill, in the order they take turns. */
  mixedAssetIds: readonly string[];
  setAssignmentMode: (mode: AssignmentMode) => void;
  pickSlot: (slotId: string | null) => void;
  toggleMixedAsset: (assetId: string) => void;
  /** Clears everything that belonged to the previous design. */
  reset: () => void;
}

export const useEditorStore = create<EditorStore>()((set) => ({
  assignmentMode: "individual",
  pickedSlotId: null,
  mixedAssetIds: [],
  setAssignmentMode: (assignmentMode) => set({ assignmentMode }),
  pickSlot: (pickedSlotId) => set({ pickedSlotId }),
  toggleMixedAsset: (assetId) =>
    set(({ mixedAssetIds }) => ({
      mixedAssetIds: mixedAssetIds.includes(assetId)
        ? mixedAssetIds.filter((id) => id !== assetId)
        : [...mixedAssetIds, assetId],
    })),
  reset: () => set({ pickedSlotId: null, mixedAssetIds: [] }),
}));
