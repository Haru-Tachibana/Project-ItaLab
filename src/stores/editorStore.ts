import { create } from "zustand";
import type { ColourRole } from "@/domain/bag";

export const ASSIGNMENT_MODES = ["individual", "repeat", "mixed"] as const;
export type AssignmentMode = (typeof ASSIGNMENT_MODES)[number];

/** Temporary interface state. It is not part of the design, so it is neither saved nor undone. */
interface EditorStore {
  assignmentMode: AssignmentMode;
  /** The slot the user picked. It may not exist in the current layout. */
  pickedSlotId: string | null;
  /** The part being coloured. The current bag may not have it. */
  pickedRole: ColourRole;
  /** Pictures chosen for a mixed fill, in the order they take turns. */
  mixedAssetIds: readonly string[];
  setAssignmentMode: (mode: AssignmentMode) => void;
  pickSlot: (slotId: string | null) => void;
  pickRole: (role: ColourRole) => void;
  toggleMixedAsset: (assetId: string) => void;
  /** Clears everything that belonged to the previous design. */
  reset: () => void;
}

export const useEditorStore = create<EditorStore>()((set) => ({
  assignmentMode: "individual",
  pickedSlotId: null,
  pickedRole: "body",
  mixedAssetIds: [],
  setAssignmentMode: (assignmentMode) => set({ assignmentMode }),
  pickSlot: (pickedSlotId) => set({ pickedSlotId }),
  pickRole: (pickedRole) => set({ pickedRole }),
  toggleMixedAsset: (assetId) =>
    set(({ mixedAssetIds }) => ({
      mixedAssetIds: mixedAssetIds.includes(assetId)
        ? mixedAssetIds.filter((id) => id !== assetId)
        : [...mixedAssetIds, assetId],
    })),
  reset: () => set({ pickedSlotId: null, pickedRole: "body", mixedAssetIds: [] }),
}));
