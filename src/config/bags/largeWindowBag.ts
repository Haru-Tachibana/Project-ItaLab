import type { BagDefinition } from "@/domain/bag";
import type { PointMm, SizeMm } from "@/domain/geometry";
import { panelRegistry } from "../panels";
import {
  bodyPart,
  bowParts,
  dRingParts,
  frillPart,
  seam,
  stitching,
  strapParts,
  windowBorderPart,
  zipParts,
} from "./partBuilders";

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
const FRILL_DEPTH_MM = 15;

export function createLargeWindowBag(spec: LargeWindowBagSpec): BagDefinition {
  const { outerSize } = spec;
  const { widthMm: width, heightMm: height } = outerSize;
  const panel = panelRegistry.get(`large-window-${spec.size.toLowerCase()}-panel`);
  const panelOrigin: PointMm = {
    xMm: (width - panel.size.widthMm) / 2,
    yMm: height - spec.windowBottomGapMm - panel.size.heightMm,
  };
  const window = { ...panelOrigin, ...panel.size };
  const seamInset = 14;
  const ringInset = 6;
  const ringY = 28;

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
    drawingMargin: { top: spec.strapDropMm + 6, right: 46, bottom: 10, left: 36 },
    partsBehindPanel: [
      ...strapParts({
        bodyWidthMm: width,
        dropMm: spec.strapDropMm,
        bandWidthMm: 20,
        spreadRatio: 0.5,
      }),
      {
        id: "top-zip-tail",
        type: "surface",
        colourRole: "body",
        shade: -0.08,
        usesMaterial: true,
        pathData: `M${width + FLARE_MM - 16} 4 L${width + FLARE_MM + 10} -20 l8 6 L${width + FLARE_MM - 2} 9 Z`,
      },
      bodyPart({ size: outerSize, flareMm: FLARE_MM, bottomCornerRadiusMm: 34 }),
      seam("seam-left", `M${-FLARE_MM + seamInset} 3 L${seamInset - 6} ${height - 18}`),
      seam(
        "seam-right",
        `M${width + FLARE_MM - seamInset} 3 L${width - seamInset + 6} ${height - 18}`,
      ),
      stitching("stitch-top", `M${-FLARE_MM + 3} 8 Q${width / 2} 13 ${width + FLARE_MM - 3} 8`),
      frillPart(window, FRILL_DEPTH_MM),
    ],
    partsInFrontOfPanel: [
      windowBorderPart(window, BORDER_MM),
      ...zipParts(window.xMm, window.xMm + window.widthMm, window.yMm - 10),
      ...dRingParts("ring-left", { xMm: ringInset, yMm: ringY }),
      ...dRingParts("ring-right", { xMm: width - ringInset, yMm: ringY }),
      ...bowParts("bow-left", { xMm: ringInset, yMm: ringY + 14 }, height * 0.24),
      ...bowParts("bow-right", { xMm: width - ringInset, yMm: ringY + 14 }, height * 0.24),
    ],
    colourRoles: ["body", "strap", "bow", "frill", "windowBorder", "lining"],
    optionalComponents: ["bow", "frill"],
    defaultAppearanceId: "pearl-nylon",
  };
}
