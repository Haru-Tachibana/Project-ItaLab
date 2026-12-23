import { useMemo } from "react";
import { appearanceRegistry } from "@/config/appearances";
import { bagRegistry } from "@/config/bags";
import { materialRegistry } from "@/config/materials";
import { panelRegistry } from "@/config/panels";
import type { BagAppearance } from "@/domain/design";
import type { SceneModel } from "@/domain/scene";
import { selectDesign, useDesignStore } from "./designStore";

export function buildSceneModel(bagId: string, appearance: BagAppearance): SceneModel {
  const bag = bagRegistry.get(bagId);
  return {
    bag,
    panel: panelRegistry.get(bag.panelId),
    material: materialRegistry.get(appearance.materialId),
    appearance,
  };
}

export function buildDefaultSceneModel(bagId: string): SceneModel {
  const { defaultAppearanceId } = bagRegistry.get(bagId);
  return buildSceneModel(bagId, appearanceRegistry.get(defaultAppearanceId).appearance);
}

export function useCurrentSceneModel(): SceneModel {
  const bagId = useDesignStore((state) => selectDesign(state).bagId);
  const appearance = useDesignStore((state) => selectDesign(state).appearance);
  return useMemo(() => buildSceneModel(bagId, appearance), [bagId, appearance]);
}
