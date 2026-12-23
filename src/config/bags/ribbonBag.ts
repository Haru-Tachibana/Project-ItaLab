import type { BagDefinition } from "@/domain/bag";
import type { PointMm, SizeMm } from "@/domain/geometry";
import { panelRegistry } from "../panels";
import {
  bodyPart,
  bowParts,
  frillPart,
  lacingParts,
  seam,
  stitching,
  strapParts,
  windowBorderPart,
  zipParts,
} from "./partBuilders";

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
const FRILL_DEPTH_MM = 15;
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
  const laceTop = 30;
  const laceBottom = height - 20;
  const laceInset = 9;
  const bowY = 20;
  const bowTail = height * 0.42;

  const lacing = (id: string, leftX: number, rightX: number) =>
    lacingParts({
      id,
      leftX,
      rightX,
      topY: laceTop,
      bottomY: laceBottom,
      crossings: LACING_CROSSINGS,
    });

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
    drawingMargin: { top: spec.strapDropMm + 6, right: 36, bottom: 10, left: 36 },
    partsBehindPanel: [
      ...strapParts({
        bodyWidthMm: width,
        dropMm: spec.strapDropMm,
        bandWidthMm: 20,
        spreadRatio: 0.56,
      }),
      bodyPart({ size: outerSize, flareMm: FLARE_MM, bottomCornerRadiusMm: 14 }),
      seam("seam-left", `M${leftSeam} 3 V${height}`),
      seam("seam-right", `M${rightSeam} 3 V${height}`),
      stitching("stitch-left", `M${leftSeam - 3} 3 V${height}`),
      stitching("stitch-right", `M${rightSeam + 3} 3 V${height}`),
      stitching("stitch-top", `M${-FLARE_MM + 3} 8 Q${width / 2} 13 ${width + FLARE_MM - 3} 8`),
      frillPart(window, FRILL_DEPTH_MM),
    ],
    partsInFrontOfPanel: [
      windowBorderPart(window, BORDER_MM),
      ...zipParts(window.xMm, window.xMm + window.widthMm, window.yMm - 9),
      ...lacing("left", laceInset - 4, leftSeam - laceInset),
      ...lacing("right", rightSeam + laceInset, width - laceInset + 4),
      ...bowParts("bow-left", { xMm: leftSeam / 2 - 2, yMm: bowY }, bowTail),
      ...bowParts("bow-right", { xMm: (rightSeam + width) / 2 + 2, yMm: bowY }, bowTail),
    ],
    colourRoles: ["body", "strap", "ribbon", "bow", "frill", "windowBorder", "lining"],
    optionalComponents: ["ribbon", "bow", "frill"],
    defaultAppearanceId: "rose-satin",
  };
}
