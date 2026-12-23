import { create } from "zustand";
import { appearanceRegistry } from "@/config/appearances";
import { bagRegistry, DEFAULT_BAG_ID } from "@/config/bags";
import { createDesign, type Design } from "@/domain/design";
import { createHistory, recordEdit, redo, undo, type History } from "@/domain/history";
import { createAppearanceSlice, type AppearanceSlice } from "./slices/appearanceSlice";
import { createBagSlice, type BagSlice } from "./slices/bagSlice";
import { createLayoutSlice, type LayoutSlice } from "./slices/layoutSlice";
import { createMerchandiseSlice, type MerchandiseSlice } from "./slices/merchandiseSlice";

/**
 * Applies an edit to the design and records it for undo.
 * Edits sharing an edit key in quick succession merge into one undo step.
 */
export type EditDesign = (editKey: string, change: (design: Design) => Design) => void;

interface HistorySlice {
  history: History<Design>;
  undo: () => void;
  redo: () => void;
}

export type DesignStore = HistorySlice &
  BagSlice &
  AppearanceSlice &
  LayoutSlice &
  MerchandiseSlice;

const DEFAULT_DESIGN_NAME = "未命名设计";

export function createDefaultDesign(bagId = DEFAULT_BAG_ID): Design {
  const bag = bagRegistry.get(bagId);
  return createDesign({
    id: crypto.randomUUID(),
    name: DEFAULT_DESIGN_NAME,
    bagId,
    appearance: appearanceRegistry.get(bag.defaultAppearanceId).appearance,
    now: Date.now(),
  });
}

export const useDesignStore = create<DesignStore>()((set) => {
  const edit: EditDesign = (editKey, change) => {
    set((state) => {
      const current = state.history.present;
      const changed = change(current);
      if (changed === current) {
        return state;
      }
      const now = Date.now();
      return {
        history: recordEdit(
          state.history,
          { ...changed, updatedAt: now },
          { key: editKey, at: now },
        ),
      };
    });
  };

  return {
    history: createHistory(createDefaultDesign()),
    undo: () => set((state) => ({ history: undo(state.history) })),
    redo: () => set((state) => ({ history: redo(state.history) })),
    ...createBagSlice(edit),
    ...createAppearanceSlice(edit),
    ...createLayoutSlice(edit),
    ...createMerchandiseSlice(edit),
  };
});

export const selectDesign = (state: DesignStore): Design => state.history.present;
