import { appearanceRegistry } from "@/config/appearances";
import { bagRegistry } from "@/config/bags";
import { isSameAppearance, type BagAppearance, type Design } from "@/domain/design";
import type { EditDesign } from "../designStore";

export interface BagSlice {
  selectBag: (bagId: string) => void;
}

/** True while the user has not changed the look the current bag came with. */
function hasDefaultAppearance(design: Design): boolean {
  const bag = bagRegistry.get(design.bagId);
  return isSameAppearance(
    design.appearance,
    appearanceRegistry.get(bag.defaultAppearanceId).appearance,
  );
}

/**
 * Keeps the user's colours, material and pattern. Decorations differ between bag models, so
 * a different model starts with its own: one has laced sides, the other clip-on bows.
 */
function appearanceForBag(design: Design, nextBagId: string): BagAppearance {
  const nextBag = bagRegistry.get(nextBagId);
  const nextDefault = appearanceRegistry.get(nextBag.defaultAppearanceId).appearance;
  if (hasDefaultAppearance(design)) {
    return nextDefault;
  }
  if (bagRegistry.get(design.bagId).model === nextBag.model) {
    return design.appearance;
  }
  return { ...design.appearance, visibleComponents: nextDefault.visibleComponents };
}

export function createBagSlice(edit: EditDesign): BagSlice {
  return {
    selectBag: (bagId) =>
      edit("bag", (design) => {
        if (design.bagId === bagId) {
          return design;
        }
        const appearance = appearanceForBag(design, bagId);
        return { ...design, bagId, appearance };
      }),
  };
}
