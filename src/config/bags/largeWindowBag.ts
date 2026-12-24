import type { BagDefinition } from "@/domain/bag";
import type { PointMm, SizeMm } from "@/domain/geometry";
import { panelRegistry } from "../panels";
import {
  bodyPart,
  openingParts,
  seam,
  stitching,
  strapAnchorPart,
  strapParts,
  windowBorderPart,
  type StrapShape,
} from "./partBuilders";
import { butterflyBowParts, dRingParts } from "./ribbonParts";

export interface LargeWindowBagSpec {
  size: BagDefinition["size"];
  outerSize: SizeMm;
  outerSizeVerified: boolean;
  strapDropMm: number;
  windowBottomGapMm: number;
  description: string;
}

const FLARE_MM = 26;
const BORDER_MM = 5;
/** Width of the folded side at the top edge. It narrows towards the bottom. */
const GUSSET_MM = 26;

export function createLargeWindowBag(spec: LargeWindowBagSpec): BagDefinition {
  const { outerSize } = spec;
  const { widthMm: width, heightMm: height } = outerSize;
  const panel = panelRegistry.get(`large-window-${spec.size.toLowerCase()}-panel`);
  const panelOrigin: PointMm = {
    xMm: (width - panel.size.widthMm) / 2,
    yMm: height - spec.windowBottomGapMm - panel.size.heightMm,
  };
  const window = { ...panelOrigin, ...panel.size };
  const strap: StrapShape = {
    bodyWidthMm: width,
    dropMm: spec.strapDropMm,
    bandWidthMm: 20,
    spreadRatio: 0.44,
  };
  const seamBottomInset = 13;
  const leftRing: PointMm = { xMm: window.xMm - 14, yMm: 24 };
  const rightRing: PointMm = { xMm: width - leftRing.xMm, yMm: leftRing.yMm };

  return {
    id: `large-window-${spec.size.toLowerCase()}`,
    model: "large-window",
    size: spec.size,
    name: `大肠痛 ${spec.size}`,
    description: spec.description,
    outerSize,
    outerSizeVerified: spec.outerSizeVerified,
    panelId: panel.id,
    panelOrigin,
    drawingMargin: { top: spec.strapDropMm + 6, right: 46, bottom: 16, left: 36 },
    partsBehindPanel: [
      ...openingParts({ bodyWidthMm: width, flareMm: FLARE_MM, gussetMm: GUSSET_MM }),
      ...strapParts(strap),
      bodyPart({ size: outerSize, flareMm: FLARE_MM, bottomCornerRadiusMm: 34 }),
      seam("seam-left", `M${-FLARE_MM + GUSSET_MM} 2 L${seamBottomInset} ${height - 5}`),
      seam(
        "seam-right",
        `M${width + FLARE_MM - GUSSET_MM} 2 L${width - seamBottomInset} ${height - 5}`,
      ),
      stitching("stitch-top", `M${-FLARE_MM + 3} 8 Q${width / 2} 13 ${width + FLARE_MM - 3} 8`),
      strapAnchorPart(strap),
      // The window is sewn beneath the top band. This bag has no zip across the front.
      stitching(
        "stitch-band",
        `M${window.xMm - BORDER_MM} ${window.yMm - BORDER_MM - 3} h${window.widthMm + BORDER_MM * 2}`,
      ),
    ],
    partsInFrontOfPanel: [
      windowBorderPart(window, BORDER_MM),
      ...dRingParts("ring-left", leftRing),
      ...dRingParts("ring-right", rightRing),
      ...butterflyBowParts({ id: "bow-left", ring: leftRing }),
      ...butterflyBowParts({ id: "bow-right", ring: rightRing }),
    ],
    colourRoles: ["body", "bow", "windowBorder", "lining"],
    optionalComponents: ["bow"],
    defaultAppearanceId: "cream-nylon",
  };
}
