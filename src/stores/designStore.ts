import { create } from "zustand";
import { appearanceRegistry } from "@/config/appearances";
import { bagRegistry, DEFAULT_BAG_ID } from "@/config/bags";
import { createDesign, type Design } from "@/domain/design";
import { createHistory, mapHistory, recordEdit, redo, undo, type History } from "@/domain/history";
import { strings } from "@/i18n";
import { createAppearanceSlice, type AppearanceSlice } from "./slices/appearanceSlice";
import { createArrangementSlice, type ArrangementSlice } from "./slices/arrangementSlice";
import { createArtworkSlice, type ArtworkSlice } from "./slices/artworkSlice";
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
  /** Replaces the whole design and forgets the undo history. */
  load: (design: Design) => void;
  /** Undo never changes the name, so it applies to every step. */
  rename: (name: string) => void;
}

export type DesignStore = HistorySlice &
  BagSlice &
  AppearanceSlice &
  LayoutSlice &
  MerchandiseSlice &
  ArrangementSlice &
  ArtworkSlice;

export function createDefaultDesign(bagId = DEFAULT_BAG_ID): Design {
  const bag = bagRegistry.get(bagId);
  return createDesign({
    id: crypto.randomUUID(),
    name: strings.designs.untitled,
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
    load: (design) => set({ history: createHistory(design) }),
    rename: (name) =>
      set((state) => ({ history: mapHistory(state.history, (design) => ({ ...design, name })) })),
    ...createBagSlice(edit),
    ...createAppearanceSlice(edit),
    ...createLayoutSlice(edit),
    ...createMerchandiseSlice(edit),
    ...createArrangementSlice(edit),
    ...createArtworkSlice(edit),
  };
});

export const selectDesign = (state: DesignStore): Design => state.history.present;
