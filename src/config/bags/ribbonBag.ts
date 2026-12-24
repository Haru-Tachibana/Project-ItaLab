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
  zipParts,
  type StrapShape,
} from "./partBuilders";
import { flatBowParts, lacingParts } from "./ribbonParts";

export interface RibbonBagSpec {
  size: BagDefinition["size"];
  outerSize: SizeMm;
  outerSizeVerified: boolean;
  strapDropMm: number;
  /** Height of the fabric beneath the window. */
  windowBottomGapMm: number;
  description: string;
}

const FLARE_MM = 12;
const BORDER_MM = 4;
const SEAM_OFFSET_MM = 5;
const LACING_CROSSINGS = 5;

export function createRibbonBag(spec: RibbonBagSpec): BagDefinition {
  const { outerSize } = spec;
  const { widthMm: width, heightMm: height } = outerSize;
  const panel = panelRegistry.get(`ribbon-${spec.size.toLowerCase()}-panel`);
  const panelOrigin: PointMm = {
    xMm: (width - panel.size.widthMm) / 2,
    yMm: height - spec.windowBottomGapMm - panel.size.heightMm,
  };
  const window = { ...panelOrigin, ...panel.size };
  const leftSeam = window.xMm - SEAM_OFFSET_MM;
  const rightSeam = window.xMm + window.widthMm + SEAM_OFFSET_MM;
  const strap: StrapShape = {
    bodyWidthMm: width,
    dropMm: spec.strapDropMm,
    bandWidthMm: 20,
    spreadRatio: 0.56,
  };
  const lacingRange = { topY: 22, bottomY: height - 17, crossings: LACING_CROSSINGS };
  /** How far the slanted side of the body lies outside its bottom edge at a height. */
  const flareAt = (y: number) => FLARE_MM * (1 - y / height);
  const outerInset = 7;
  const seamInset = 9;
  const bowX = leftSeam / 2 - 8;
  const bow = { y: 23, tailMm: height * 0.38 };

  return {
    id: `ribbon-${spec.size.toLowerCase()}`,
    model: "ribbon",
    size: spec.size,
    name: `丝带痛 ${spec.size}`,
    description: spec.description,
    outerSize,
    outerSizeVerified: spec.outerSizeVerified,
    panelId: panel.id,
    panelOrigin,
    drawingMargin: { top: spec.strapDropMm + 6, right: 36, bottom: 16, left: 36 },
    partsBehindPanel: [
      ...openingParts({ bodyWidthMm: width, flareMm: FLARE_MM, gussetMm: 24 }),
      ...strapParts(strap),
      bodyPart({ size: outerSize, flareMm: FLARE_MM, bottomCornerRadiusMm: 14 }),
      seam("seam-left", `M${leftSeam} 3 V${height}`),
      seam("seam-right", `M${rightSeam} 3 V${height}`),
      stitching("stitch-left", `M${leftSeam - 3} 3 V${height}`),
      stitching("stitch-right", `M${rightSeam + 3} 3 V${height}`),
      stitching("stitch-top", `M${-FLARE_MM + 3} 8 Q${width / 2} 13 ${width + FLARE_MM - 3} 8`),
      strapAnchorPart(strap),
      stitching(
        "stitch-bottom",
        `M${leftSeam} ${window.yMm + window.heightMm + BORDER_MM + 3} H${rightSeam}`,
      ),
    ],
    partsInFrontOfPanel: [
      windowBorderPart(window, BORDER_MM),
      ...zipParts(window.xMm, window.xMm + window.widthMm, window.yMm - 9),
      ...lacingParts({
        ...lacingRange,
        id: "left",
        leftX: (y) => outerInset - flareAt(y),
        rightX: () => leftSeam - seamInset,
      }),
      ...lacingParts({
        ...lacingRange,
        id: "right",
        leftX: () => rightSeam + seamInset,
        rightX: (y) => width - outerInset + flareAt(y),
      }),
      ...flatBowParts({
        id: "bow-left",
        knot: { xMm: bowX, yMm: bow.y },
        side: -1,
        tailMm: bow.tailMm,
      }),
      ...flatBowParts({
        id: "bow-right",
        knot: { xMm: width - bowX, yMm: bow.y },
        side: 1,
        tailMm: bow.tailMm,
      }),
    ],
    colourRoles: ["body", "ribbon", "windowBorder", "lining"],
    optionalComponents: ["ribbon"],
    defaultAppearanceId: "cream-satin",
  };
}
