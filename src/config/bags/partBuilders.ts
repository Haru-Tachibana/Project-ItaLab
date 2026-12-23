import type { BagPart, HardwarePart, LinePart, SurfacePart } from "@/domain/bag";
import type { PointMm, RectMm, SizeMm } from "@/domain/geometry";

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

  return [
    { id: "strap", type: "surface", colourRole: "body", usesMaterial: true, pathData: front },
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

/** A gathered trim around the window, drawn beneath the border. */
export function frillPart(window: RectMm, depthMm: number): SurfacePart {
  const targetScallopMm = 15;
  const { xMm: x, yMm: y, widthMm: width, heightMm: height } = window;
  const side = (lengthMm: number, stepX: number, stepY: number) => {
    const count = Math.round(lengthMm / targetScallopMm);
    const step = lengthMm / count;
    const scallop = `a${step / 2} ${depthMm} ${stepY === 0 ? 0 : 90} 0 1 ${stepX * step} ${stepY * step}`;
    return Array.from({ length: count }, () => scallop).join(" ");
  };
  return {
    id: "frill",
    type: "surface",
    colourRole: "frill",
    usesMaterial: false,
    component: "frill",
    pathData: [
      `M${x} ${y}`,
      side(width, 1, 0),
      side(height, 0, 1),
      side(width, -1, 0),
      side(height, 0, -1),
      "Z",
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
      id: "zip-pull",
      type: "hardware",
      finish: "fill",
      widthMm: 0.5,
      pathData: `M${startX + 2} ${y - 4} h8 v6 h-2.5 v12 h-3 v-12 h-2.5 Z`,
    },
  ];
}

export function dRingParts(id: string, centre: PointMm): BagPart[] {
  const { xMm: x, yMm: y } = centre;
  const ring: HardwarePart = {
    id: `${id}-ring`,
    type: "hardware",
    finish: "stroke",
    widthMm: 2.4,
    pathData: `M${x - 9} ${y} h18 c0 12 -4 16 -9 16 s-9 -4 -9 -16 Z`,
  };
  const tab: SurfacePart = {
    id: `${id}-tab`,
    type: "surface",
    colourRole: "body",
    shade: -0.1,
    usesMaterial: true,
    pathData: `M${x - 6} ${y - 14} h12 v16 h-12 Z`,
  };
  return [ring, tab];
}

export interface LacingShape {
  id: string;
  leftX: number;
  rightX: number;
  topY: number;
  bottomY: number;
  crossings: number;
}

/** Criss-cross ribbon threaded through two columns of eyelets. */
export function lacingParts(shape: LacingShape): BagPart[] {
  const { id, leftX, rightX, topY, bottomY, crossings } = shape;
  const step = (bottomY - topY) / crossings;
  const eyeletRadius = 3;
  const crossing = (fromX: number, toX: number) =>
    Array.from({ length: crossings }, (_, index) => {
      const y = topY + step * index;
      const bulge = (toX - fromX) * 0.12;
      return `M${fromX} ${y} Q${(fromX + toX) / 2 + bulge} ${y + step * 0.38} ${toX} ${y + step}`;
    }).join(" ");
  const eyelets = [leftX, rightX]
    .flatMap((x) =>
      Array.from({ length: crossings + 1 }, (_, index) => {
        const y = topY + step * index;
        return (
          `M${x - eyeletRadius} ${y} a${eyeletRadius} ${eyeletRadius} 0 1 0 ${eyeletRadius * 2} 0 ` +
          `a${eyeletRadius} ${eyeletRadius} 0 1 0 ${-eyeletRadius * 2} 0`
        );
      }),
    )
    .join(" ");

  const lace = (suffix: string, pathData: string, shade: number): LinePart => ({
    id: `${id}-${suffix}`,
    type: "line",
    colourRole: "ribbon",
    component: "ribbon",
    widthMm: 7,
    shade,
    pathData,
  });

  return [
    { id: `${id}-eyelets`, type: "hardware", finish: "stroke", widthMm: 1.8, pathData: eyelets },
    lace("lace-under", crossing(leftX, rightX), -0.24),
    lace("lace-over", crossing(rightX, leftX), 0),
  ];
}

/** A ribbon bow with two loops and two hanging tails. */
export function bowParts(id: string, knot: PointMm, tailMm: number): BagPart[] {
  const { xMm: x, yMm: y } = knot;
  const surface = (suffix: string, pathData: string, shade: number): SurfacePart => ({
    id: `${id}-${suffix}`,
    type: "surface",
    colourRole: "bow",
    component: "bow",
    usesMaterial: false,
    shade,
    pathData,
  });
  const loop = (direction: 1 | -1) =>
    `M${x} ${y - 3} C${x + direction * 12} ${y - 15} ${x + direction * 32} ${y - 15} ` +
    `${x + direction * 33} ${y - 6} C${x + direction * 34} ${y + 5} ${x + direction * 30} ${y + 9} ` +
    `${x + direction * 22} ${y + 8} C${x + direction * 13} ${y + 7} ${x + direction * 6} ${y + 4} ${x} ${y + 3} Z`;
  const loopFold = (direction: 1 | -1) =>
    `M${x} ${y} C${x + direction * 10} ${y - 6} ${x + direction * 20} ${y - 7} ${x + direction * 27} ${y - 3} ` +
    `C${x + direction * 18} ${y + 1} ${x + direction * 9} ${y + 2} ${x} ${y} Z`;
  const tail = (direction: 1 | -1, length: number) => {
    const endX = x + direction * 11;
    return (
      `M${x - 3} ${y + 2} C${x + direction * 3} ${y + length * 0.35} ${endX - 9} ${y + length * 0.6} ` +
      `${endX - 5} ${y + length} l5 -5 l5 7 C${endX + 1} ${y + length * 0.6} ` +
      `${x + direction * 11} ${y + length * 0.3} ${x + 4} ${y + 2} Z`
    );
  };

  return [
    surface("tail-back", tail(-1, tailMm), -0.2),
    surface("tail-front", tail(1, tailMm * 0.82), -0.06),
    surface("loop-left", loop(-1), 0),
    surface("loop-right", loop(1), 0.05),
    surface("fold-left", loopFold(-1), -0.3),
    surface("fold-right", loopFold(1), -0.26),
    surface("knot", `M${x - 5} ${y - 5} q5 -3 10 0 q2 5 0 10 q-5 3 -10 0 q-2 -5 0 -10 Z`, 0.12),
  ];
}
