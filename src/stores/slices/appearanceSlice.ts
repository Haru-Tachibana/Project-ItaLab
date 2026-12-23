import { appearanceRegistry } from "@/config/appearances";
import { bagRegistry } from "@/config/bags";
import type { ColourRole, OptionalComponent, PatternTarget } from "@/domain/bag";
import type { BagAppearance } from "@/domain/design";
import type { PatternSettings } from "@/domain/pattern";
import type { EditDesign } from "../designStore";

export interface AppearanceSlice {
  setColour: (role: ColourRole, hexColour: string) => void;
  setMaterial: (materialId: string) => void;
  setComponentVisible: (component: OptionalComponent, isVisible: boolean) => void;
  updatePattern: (changes: Partial<PatternSettings>) => void;
  setPatternTarget: (target: PatternTarget, isEnabled: boolean) => void;
  resetAppearance: () => void;
}

export function createAppearanceSlice(edit: EditDesign): AppearanceSlice {
  const editAppearance = (
    editKey: string,
    change: (appearance: BagAppearance) => BagAppearance,
  ) => {
    edit(editKey, (design) => ({ ...design, appearance: change(design.appearance) }));
  };

  return {
    setColour: (role, hexColour) =>
      editAppearance(`colour-${role}`, (appearance) => ({
        ...appearance,
        colours: { ...appearance.colours, [role]: hexColour },
      })),
    setMaterial: (materialId) =>
      editAppearance("material", (appearance) => ({ ...appearance, materialId })),
    setComponentVisible: (component, isVisible) =>
      editAppearance(`component-${component}-${isVisible}`, (appearance) => ({
        ...appearance,
        visibleComponents: { ...appearance.visibleComponents, [component]: isVisible },
      })),
    updatePattern: (changes) =>
      editAppearance(`pattern-${Object.keys(changes).join("-")}`, (appearance) => ({
        ...appearance,
        pattern: { ...appearance.pattern, ...changes },
      })),
    setPatternTarget: (target, isEnabled) =>
      editAppearance(`pattern-target-${target}-${isEnabled}`, (appearance) => {
        const others = appearance.patternTargets.filter((current) => current !== target);
        return { ...appearance, patternTargets: isEnabled ? [...others, target] : others };
      }),
    resetAppearance: () =>
      edit("reset-appearance", (design) => {
        const bag = bagRegistry.get(design.bagId);
        const { appearance } = appearanceRegistry.get(bag.defaultAppearanceId);
        return design.appearance === appearance ? design : { ...design, appearance };
      }),
  };
}
