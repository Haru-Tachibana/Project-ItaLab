import type { BagDefinition } from "./bag";
import type { BagAppearance } from "./design";
import type { RectMm } from "./geometry";
import type { MaterialDefinition } from "./material";
import type { DisplayPanelDefinition } from "./panel";

/** Everything a renderer needs, with configuration IDs already resolved. */
export interface SceneModel {
  bag: BagDefinition;
  panel: DisplayPanelDefinition;
  material: MaterialDefinition;
  appearance: BagAppearance;
}

export function bagDrawingBounds(bag: BagDefinition): RectMm {
  const { drawingMargin: margin, outerSize } = bag;
  return {
    xMm: -margin.left,
    yMm: -margin.top,
    widthMm: outerSize.widthMm + margin.left + margin.right,
    heightMm: outerSize.heightMm + margin.top + margin.bottom,
  };
}
