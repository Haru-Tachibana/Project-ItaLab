import type { BagPart, LinePart, SurfacePart } from "@/domain/bag";
import type { RectMm, SizeMm } from "@/domain/geometry";

/** Reusable building blocks for bag artwork. All coordinates are bag millimetres. */

export interface BodyShape {
  size: SizeMm;
  /** How far the top edge extends beyond the bottom edge on each side. */
  flareMm: number;
  bottomCornerRadiusMm: number;
}

export function bodyPart({ size, flareMm, bottomCornerRadiusMm: radius }: BodyShape): SurfacePart {
  const { widthMm: width, heightMm: height } = size;
  const cornerInset = (flareMm * radius) / height;
  return {
    id: "body",
    type: "surface",
    colourRole: "body",
    usesMaterial: true,
    patternTarget: "body",
    pathData: [
      `M${-flareMm} 0 Q${width / 2} 5 ${width + flareMm} 0`,
      `L${width + cornerInset} ${height - radius}`,
      `Q${width} ${height} ${width - radius} ${height}`,
      `Q${width / 2} ${height + 3} ${radius} ${height}`,
      `Q0 ${height} ${-cornerInset} ${height - radius} Z`,
    ].join(" "),
  };
}

export interface StrapShape {
  bodyWidthMm: number;
  dropMm: number;
  bandWidthMm: number;
  /** Distance between the outer edges of the two strap ends, as a share of the body width. */
  spreadRatio: number;
}

/** The strap is sewn from the body fabric, so it always shares the body colour. */
export function strapParts(shape: StrapShape): BagPart[] {
  const { bodyWidthMm, dropMm, bandWidthMm: band, spreadRatio } = shape;
  const centre = bodyWidthMm / 2;
  const halfSpread = (bodyWidthMm * spreadRatio) / 2;
  const anchorY = 14;
  const innerTop = -dropMm + band * 0.7;
  const arch = (half: number, top: number, direction: 1 | -1) => {
    const start = centre - half * direction;
    const end = centre + half * direction;
    const lean = half * 0.28 * direction;
    const crown = half * 0.42 * direction;
    return {
      start,
      curve:
        `C${start + lean} ${top * 0.55} ${centre - crown} ${top} ${centre} ${top} ` +
        `C${centre + crown} ${top} ${end - lean} ${top * 0.55} ${end} ${anchorY}`,
    };
  };
  const outer = arch(halfSpread, -dropMm, 1);
  const inner = arch(halfSpread - band, innerTop, -1);
  const front =
    `M${outer.start} ${anchorY} ${outer.curve} ` + `L${inner.start} ${anchorY} ${inner.curve} Z`;

  const stitchLine = (half: number, top: number) => {
    const { start, curve } = arch(half, top, 1);
    return `M${start} ${anchorY} ${curve}`;
  };
  const stitchInset = 3;

  return [
    { id: "strap", type: "surface", colourRole: "body", usesMaterial: true, pathData: front },
    stitching("strap-stitch-outer", stitchLine(halfSpread - stitchInset, -dropMm + stitchInset)),
    stitching(
      "strap-stitch-inner",
      stitchLine(halfSpread - band + stitchInset, innerTop - stitchInset),
    ),
  ];
}

/** The pointed stitching that holds the ends of the strap inside the top hem. */
export function strapAnchorPart({ bodyWidthMm, bandWidthMm, spreadRatio }: StrapShape): LinePart {
  const centre = bodyWidthMm / 2;
  const halfSpread = (bodyWidthMm * spreadRatio) / 2;
  const point = (outerX: number, direction: 1 | -1) =>
    `M${outerX} 9 l${(bandWidthMm / 2) * direction} 10 l${(bandWidthMm / 2) * direction} -10`;
  return stitching(
    "strap-anchors",
    `${point(centre - halfSpread, 1)} ${point(centre + halfSpread, -1)}`,
  );
}

export interface OpeningShape {
  bodyWidthMm: number;
  flareMm: number;
  /** Width of the folded side of the bag at the top edge. */
  gussetMm: number;
}

/** What shows above the front: the rim of the back and the end of the main zip. */
export function openingParts({ bodyWidthMm, flareMm, gussetMm }: OpeningShape): SurfacePart[] {
  const left = -flareMm + gussetMm;
  const right = bodyWidthMm + flareMm - gussetMm;
  const part = (id: string, shade: number, pathData: string): SurfacePart => ({
    id,
    type: "surface",
    colourRole: "body",
    shade,
    usesMaterial: true,
    pathData,
  });
  return [
    part(
      "top-zip-tail",
      -0.12,
      `M${right - 10} 0 C${right + 4} -13 ${right + 18} -12 ${right + 34} 1 l5 -2 l3 9 l-9 3 ` +
        `C${right + 18} 0 ${right + 6} 0 ${right - 6} 6 Z`,
    ),
    part(
      "back-rim",
      -0.26,
      `M${left} -4 Q${bodyWidthMm / 2} 0 ${right} -4 V6 Q${bodyWidthMm / 2} 10 ${left} 6 Z`,
    ),
  ];
}

export function stitching(id: string, pathData: string): LinePart {
  return {
    id,
    type: "line",
    colourRole: "body",
    shade: -0.28,
    widthMm: 0.8,
    dashMm: [3, 2],
    pathData,
  };
}

export function seam(id: string, pathData: string): LinePart {
  return { id, type: "line", colourRole: "body", shade: -0.22, widthMm: 1.4, pathData };
}

export function windowBorderPart(window: RectMm, borderMm: number): SurfacePart {
  const { xMm: x, yMm: y, widthMm: width, heightMm: height } = window;
  const radius = 4;
  const outerWidth = width + borderMm * 2;
  const outerHeight = height + borderMm * 2;
  return {
    id: "window-border",
    type: "surface",
    colourRole: "windowBorder",
    usesMaterial: true,
    pathData: [
      `M${x - borderMm + radius} ${y - borderMm}`,
      `h${outerWidth - radius * 2} q${radius} 0 ${radius} ${radius}`,
      `v${outerHeight - radius * 2} q0 ${radius} ${-radius} ${radius}`,
      `h${-(outerWidth - radius * 2)} q${-radius} 0 ${-radius} ${-radius}`,
      `v${-(outerHeight - radius * 2)} q0 ${-radius} ${radius} ${-radius} Z`,
      // The opening runs in the opposite direction so that it is cut out of the frame.
      `M${x} ${y} v${height} h${width} v${-height} Z`,
    ].join(" "),
  };
}

export function zipParts(startX: number, endX: number, y: number): BagPart[] {
  return [
    {
      id: "zip-tape",
      type: "line",
      colourRole: "windowBorder",
      shade: -0.14,
      widthMm: 6,
      pathData: `M${startX} ${y} H${endX}`,
    },
    {
      id: "zip-teeth",
      type: "line",
      colourRole: "windowBorder",
      shade: -0.4,
      widthMm: 1.8,
      dashMm: [1.4, 1],
      pathData: `M${startX} ${y} H${endX}`,
    },
    {
      id: "zip-slider",
      type: "hardware",
      metal: "gold",
      finish: "fill",
      widthMm: 0.6,
      pathData: `M${startX + 2} ${y - 4} h8 l-1.2 8.5 h-5.6 Z`,
    },
    {
      id: "zip-pull",
      type: "hardware",
      metal: "gold",
      finish: "fill",
      widthMm: 0.6,
      pathData:
        `M${startX + 4.4} ${y + 2} h3.2 l1.6 12 q0 3.4 -3.2 3.4 q-3.2 0 -3.2 -3.4 Z ` +
        // A slot, cut out by running in the opposite direction.
        `M${startX + 5} ${y + 9} l-0.5 5 h3 l-0.5 -5 Z`,
    },
  ];
}
