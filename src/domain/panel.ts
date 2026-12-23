import { insetRect, type InsetsMm, type RectMm, type SizeMm } from "./geometry";

export type PanelShape =
  | { type: "rectangle" }
  | { type: "rounded-rectangle"; cornerRadiusMm: number }
  /** An SVG path in panel millimetres. */
  | { type: "path"; pathData: string };

/** The window in which merchandise is displayed. It knows nothing about the bag around it. */
export interface DisplayPanelDefinition {
  id: string;
  size: SizeMm;
  shape: PanelShape;
  padding: InsetsMm;
}

/** The part of the panel where merchandise physically fits. */
export function usableArea(panel: DisplayPanelDefinition): RectMm {
  return insetRect(panel.size, panel.padding);
}
