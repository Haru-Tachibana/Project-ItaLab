import type { DisplayPanelDefinition } from "@/domain/panel";
import { createRegistry } from "./registry";

const NO_PADDING = { top: 0, right: 0, bottom: 0, left: 0 };

/**
 * Sources disagree on the Ribbon S height: 210 mm on the size poster, 190 mm in the tiling guides.
 * The window is drawn at 210 and merchandise is kept within 190. Placing the difference at the top,
 * beside the zip, is an assumption that needs checking against a real bag.
 */
const RIBBON_S_ZIP_CLEARANCE_MM = 20;

export const panelRegistry = createRegistry<DisplayPanelDefinition>("panel", [
  {
    id: "ribbon-s-panel",
    size: { widthMm: 275, heightMm: 210 },
    shape: { type: "rectangle" },
    padding: { ...NO_PADDING, top: RIBBON_S_ZIP_CLEARANCE_MM },
  },
  {
    id: "ribbon-l-panel",
    size: { widthMm: 360, heightMm: 260 },
    shape: { type: "rectangle" },
    padding: NO_PADDING,
  },
  {
    id: "large-window-s-panel",
    size: { widthMm: 285, heightMm: 200 },
    shape: { type: "rectangle" },
    padding: NO_PADDING,
  },
  {
    id: "large-window-l-panel",
    size: { widthMm: 350, heightMm: 260 },
    shape: { type: "rectangle" },
    padding: NO_PADDING,
  },
]);
