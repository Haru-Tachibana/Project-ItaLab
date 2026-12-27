import type { BagDefinition } from "@/domain/bag";
import { createRegistry } from "../registry";
import { createLargeWindowBag } from "./largeWindowBag";
import { createRibbonBag } from "./ribbonBag";

/**
 * Outer widths are measured along the bottom edge. Ribbon L has no published measurements. It was
 * scaled from a product photograph using the known panel width. The large-window bags use the
 * measurements WEGO publishes for its plain ita bag: `docs/glossary.md`. The strap of size S is
 * not among them and remains an estimate.
 */
export const bagRegistry = createRegistry<BagDefinition>("bag", [
  createRibbonBag({
    size: "S",
    outerSize: { widthMm: 360, heightMm: 280 },
    outerSizeVerified: true,
    strapDropMm: 240,
    windowBottomGapMm: 25,
  }),
  createRibbonBag({
    size: "L",
    outerSize: { widthMm: 440, heightMm: 350 },
    outerSizeVerified: false,
    strapDropMm: 265,
    windowBottomGapMm: 32,
  }),
  createLargeWindowBag({
    size: "S",
    outerSize: { widthMm: 330, heightMm: 260 },
    outerSizeVerified: true,
    strapDropMm: 310,
    windowBottomGapMm: 14,
  }),
  createLargeWindowBag({
    size: "L",
    outerSize: { widthMm: 400, heightMm: 320 },
    outerSizeVerified: true,
    strapDropMm: 290,
    windowBottomGapMm: 17,
  }),
]);

export const DEFAULT_BAG_ID = "ribbon-s";
