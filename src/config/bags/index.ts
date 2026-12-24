import type { BagDefinition } from "@/domain/bag";
import { createRegistry } from "../registry";
import { createLargeWindowBag } from "./largeWindowBag";
import { createRibbonBag } from "./ribbonBag";

/**
 * Outer widths are measured along the bottom edge. Only Ribbon S has published measurements.
 * The others were scaled from a product photograph using the known panel width. The same method
 * was within five percent of the published Ribbon S size.
 */
export const bagRegistry = createRegistry<BagDefinition>("bag", [
  createRibbonBag({
    size: "S",
    outerSize: { widthMm: 360, heightMm: 280 },
    outerSizeVerified: true,
    strapDropMm: 240,
    windowBottomGapMm: 25,
    description: "两侧丝带交叉系结，适合日常背。",
  }),
  createRibbonBag({
    size: "L",
    outerSize: { widthMm: 440, heightMm: 350 },
    outerSizeVerified: false,
    strapDropMm: 265,
    windowBottomGapMm: 32,
    description: "同款丝带设计，痛层更大。",
  }),
  createLargeWindowBag({
    size: "S",
    outerSize: { widthMm: 360, heightMm: 285 },
    outerSizeVerified: false,
    strapDropMm: 310,
    windowBottomGapMm: 14,
    description: "两侧挂着缎面大蝴蝶结，包身上宽下窄。",
  }),
  createLargeWindowBag({
    size: "L",
    outerSize: { widthMm: 415, heightMm: 340 },
    outerSizeVerified: false,
    strapDropMm: 310,
    windowBottomGapMm: 17,
    description: "同款蝴蝶结设计，痛层更大。",
  }),
]);

export const DEFAULT_BAG_ID = "ribbon-s";
