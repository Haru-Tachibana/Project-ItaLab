import { appearanceRegistry } from "@/config/appearances";
import { bagRegistry } from "@/config/bags";
import {
  isOptionalComponent,
  type ColourRole,
  type OptionalComponent,
  type PatternTarget,
} from "@/domain/bag";
import { isSameAppearance, type BagAppearance } from "@/domain/design";
import type { PatternSettings } from "@/domain/pattern";
import type { EditDesign } from "../designStore";

export interface AppearanceSlice {
  /** Colouring a hidden decoration also shows it. */
  setColour: (role: ColourRole, hexColour: string) => void;
  setMaterial: (materialId: string) => void;
  hideComponent: (component: OptionalComponent) => void;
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
    /** Colouring a hidden decoration also shows it. */
    setColour: (role, hexColour) =>
      editAppearance(`colour-${role}`, (appearance) => ({
        ...appearance,
        colours: { ...appearance.colours, [role]: hexColour },
        visibleComponents: isOptionalComponent(role)
          ? { ...appearance.visibleComponents, [role]: true }
          : appearance.visibleComponents,
      })),
    setMaterial: (materialId) =>
      editAppearance("material", (appearance) => ({ ...appearance, materialId })),
    hideComponent: (component) =>
      editAppearance(`hide-${component}`, (appearance) => ({
        ...appearance,
        visibleComponents: { ...appearance.visibleComponents, [component]: false },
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
        return isSameAppearance(design.appearance, appearance) ? design : { ...design, appearance };
      }),
  };
}
