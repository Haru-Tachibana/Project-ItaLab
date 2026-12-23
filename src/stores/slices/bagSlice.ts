import { appearanceRegistry } from "@/config/appearances";
import { bagRegistry } from "@/config/bags";
import type { Design } from "@/domain/design";
import type { EditDesign } from "../designStore";

export interface BagSlice {
  selectBag: (bagId: string) => void;
}

/** True while the user has not changed the look the current bag came with. */
function hasDefaultAppearance(design: Design): boolean {
  const bag = bagRegistry.get(design.bagId);
  return design.appearance === appearanceRegistry.get(bag.defaultAppearanceId).appearance;
}

export function createBagSlice(edit: EditDesign): BagSlice {
  return {
    selectBag: (bagId) =>
      edit("bag", (design) => {
        if (design.bagId === bagId) {
          return design;
        }
        const nextBag = bagRegistry.get(bagId);
        const appearance = hasDefaultAppearance(design)
          ? appearanceRegistry.get(nextBag.defaultAppearanceId).appearance
          : design.appearance;
        return { ...design, bagId, appearance };
      }),
  };
}
