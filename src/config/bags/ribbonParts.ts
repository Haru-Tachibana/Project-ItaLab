import type { BagPart, HardwarePart, RibbonPart, SurfacePart } from "@/domain/bag";
import type { PointMm } from "@/domain/geometry";
import type { SheenStop } from "@/domain/material";

/** Satin ribbon artwork: laced sides, flat bows and butterfly bows. All sizes are millimetres. */

type Side = 1 | -1;

/** Lightest where the ribbon bulges towards the viewer, darkest where it dips into an eyelet. */
const LACE_SHEEN: readonly SheenStop[] = [
  { offset: 0, strength: -0.5 },
  { offset: 0.16, strength: -0.12 },
  { offset: 0.36, strength: 0.3 },
  { offset: 0.5, strength: 0.08 },
  { offset: 0.68, strength: 0.26 },
  { offset: 0.86, strength: -0.12 },
  { offset: 1, strength: -0.5 },
];

/** From the knot, where the fabric is gathered, to the outer fold. */
const LOOP_SHEEN: readonly SheenStop[] = [
  { offset: 0, strength: -0.42 },
  { offset: 0.2, strength: -0.1 },
  { offset: 0.48, strength: 0.34 },
  { offset: 0.72, strength: 0.06 },
  { offset: 0.9, strength: 0.16 },
  { offset: 1, strength: -0.16 },
];

const TAIL_SHEEN: readonly SheenStop[] = [
  { offset: 0, strength: -0.45 },
  { offset: 0.14, strength: -0.1 },
  { offset: 0.38, strength: 0.26 },
  { offset: 0.62, strength: -0.02 },
  { offset: 0.84, strength: 0.2 },
  { offset: 1, strength: 0 },
];

const KNOT_SHEEN: readonly SheenStop[] = [
  { offset: 0, strength: -0.24 },
  { offset: 0.45, strength: 0.34 },
  { offset: 1, strength: -0.24 },
];

const FOLD_SHEEN: readonly SheenStop[] = [
  { offset: 0, strength: -0.3 },
  { offset: 1, strength: 0 },
];

function format(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** Writes local coordinates as bag coordinates. The mirrored side gets the same artwork flipped. */
function placeAt(origin: PointMm, side: Side) {
  const point = (x: number, y: number): PointMm => ({
    xMm: origin.xMm + x * side,
    yMm: origin.yMm + y,
  });
  /** Fills a path template: every pair of numbers is one absolute point. */
  const path = (template: string) =>
    template.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x: string, y: string) => {
      const { xMm, yMm } = point(Number(x), Number(y));
      return `${format(xMm)} ${format(yMm)}`;
    });
  return { point, path };
}

interface BandShape {
  /** A cubic curve along the middle of the ribbon. */
  centreLine: readonly [PointMm, PointMm, PointMm, PointMm];
  /** Ribbon width at a position from 0 to 1 along the curve. */
  widthAt: (position: number) => number;
  /** How much longer one edge is than the other at the far end, for a slanted cut. */
  endSlantMm?: number;
}

const BAND_STEPS = 18;

/** The outline of a ribbon that follows a curve. */
function bandPath({ centreLine, widthAt, endSlantMm = 0 }: BandShape): string {
  const [start, firstControl, secondControl, end] = centreLine;
  const edge = (side: Side) =>
    Array.from({ length: BAND_STEPS + 1 }, (_, step) => {
      const t = step / BAND_STEPS;
      const u = 1 - t;
      const along = (axis: keyof PointMm) =>
        u ** 3 * start[axis] +
        3 * u * u * t * firstControl[axis] +
        3 * u * t * t * secondControl[axis] +
        t ** 3 * end[axis];
      const slope = (axis: keyof PointMm) =>
        u * u * (firstControl[axis] - start[axis]) +
        2 * u * t * (secondControl[axis] - firstControl[axis]) +
        t * t * (end[axis] - secondControl[axis]);
      const length = Math.hypot(slope("xMm"), slope("yMm"));
      const direction = { x: slope("xMm") / length, y: slope("yMm") / length };
      const offset = (widthAt(t) / 2) * side;
      const extension = step === BAND_STEPS ? (endSlantMm / 2) * side : 0;
      const x = along("xMm") - direction.y * offset + direction.x * extension;
      const y = along("yMm") + direction.x * offset + direction.y * extension;
      return `${format(x)} ${format(y)}`;
    });
  return `M${[...edge(1), ...edge(-1).reverse()].join(" L")} Z`;
}

export interface LacingShape {
  id: string;
  /** The columns of eyelets may lean with the side of the bag. */
  leftX: (y: number) => number;
  rightX: (y: number) => number;
  topY: number;
  bottomY: number;
  crossings: number;
}

const LACE_WIDTH_MM = 12.5;
/** A ribbon is squeezed together where it passes through an eyelet. */
const LACE_GATHERED_WIDTH_MM = 4.5;
const EYELET_RADIUS_MM = 4;

function laceWidthAt(position: number): number {
  const openness = Math.min(Math.sin(Math.PI * position) * 1.5, 1);
  return LACE_GATHERED_WIDTH_MM + (LACE_WIDTH_MM - LACE_GATHERED_WIDTH_MM) * openness;
}

/** Criss-cross ribbon threaded through two columns of eyelets. */
export function lacingParts(shape: LacingShape): BagPart[] {
  const { id, leftX, rightX, topY, bottomY, crossings } = shape;
  const step = (bottomY - topY) / crossings;
  const rows = Array.from({ length: crossings + 1 }, (_, index) => topY + step * index);
  const eyelets = [leftX, rightX]
    .flatMap((xAt) => rows.map((y) => circlePath({ xMm: xAt(y), yMm: y }, EYELET_RADIUS_MM)))
    .join(" ");

  const lace = (row: number, isOver: boolean): RibbonPart => {
    const top = topY + step * row;
    const bottom = top + step;
    // The ribbon on top changes sides from one crossing to the next.
    const startsLeft = isOver === (row % 2 === 0);
    const [fromX, toX] = startsLeft ? [leftX(top), rightX(bottom)] : [rightX(top), leftX(bottom)];
    const run = toX - fromX;
    const from = { xMm: fromX, yMm: top };
    const to = { xMm: toX, yMm: bottom };
    return {
      id: `${id}-lace-${row}-${isOver ? "over" : "under"}`,
      type: "ribbon",
      colourRole: "ribbon",
      component: "ribbon",
      shade: isOver ? 0 : -0.14,
      castsShadow: true,
      sheen: { from, to, stops: LACE_SHEEN },
      pathData: bandPath({
        centreLine: [
          from,
          { xMm: fromX + run * 0.42, yMm: top + step * 0.2 },
          { xMm: fromX + run * 0.72, yMm: top + step * 0.66 },
          to,
        ],
        widthAt: laceWidthAt,
      }),
    };
  };

  return [
    {
      id: `${id}-eyelet-holes`,
      type: "surface",
      colourRole: "body",
      shade: -0.85,
      usesMaterial: false,
      pathData: eyelets,
    },
    {
      id: `${id}-eyelets`,
      type: "hardware",
      metal: "gold",
      finish: "stroke",
      widthMm: 2,
      pathData: eyelets,
    },
    ...rows.slice(1).flatMap((_, row) => [lace(row, false), lace(row, true)]),
  ];
}

function circlePath({ xMm: x, yMm: y }: PointMm, radius: number): string {
  const [left, across] = [format(x - radius), format(radius * 2)];
  const arc = `a${radius} ${radius} 0 1 0`;
  return `M${left} ${format(y)} ${arc} ${across} 0 ${arc} -${across} 0 Z`;
}

interface BowShape {
  id: string;
  knot: PointMm;
  /** 1 for the bow on the right of the bag, -1 for the mirrored one on the left. */
  side: Side;
}

/**
 * The bow that ends the lacing: a narrow ribbon folded flat, with a square knot and long, straight
 * tails. It is the same ribbon as the lacing, so it shares its colour and visibility.
 */
export function flatBowParts({ id, knot, side, tailMm }: BowShape & { tailMm: number }): BagPart[] {
  const { point, path } = placeAt(knot, side);
  const ribbon = (
    suffix: string,
    pathData: string,
    sheen: RibbonPart["sheen"],
    shade = 0,
  ): RibbonPart => ({
    id: `${id}-${suffix}`,
    type: "ribbon",
    colourRole: "ribbon",
    component: "ribbon",
    castsShadow: true,
    shade,
    sheen,
    pathData,
  });
  const tail = (suffix: string, endX: number, length: number, shade: number) =>
    ribbon(
      suffix,
      bandPath({
        centreLine: [
          point(endX * 0.2, 2),
          point(endX * 1.3, length * 0.3),
          point(endX * 0.6, length * 0.7),
          point(endX, length),
        ],
        widthAt: (position) => 8 + 4.5 * Math.min(position * 4, 1),
        endSlantMm: 8 * Math.sign(endX) * side,
      }),
      { from: point(0, 2), to: point(endX, length), stops: TAIL_SHEEN },
      shade,
    );
  // The outer loop sits a little higher, as if pulled by the ribbon behind it.
  const outer = { from: point(3, 0), to: point(36, -4), stops: LOOP_SHEEN };
  const inner = { from: point(-3, 0), to: point(-35, 3), stops: LOOP_SHEEN };

  return [
    tail("tail-back", -8, tailMm * 0.84, -0.14),
    tail("tail-front", 8, tailMm, 0),
    ribbon("loop-outer-back", path("M0,-6 L31,-13 Q35,-13 35,-8 L34,0 L0,2 Z"), outer, -0.42),
    ribbon("loop-inner-back", path("M0,-6 L-30,-7 Q-34,-7 -34,-2 L-33,4 L0,2 Z"), inner, -0.42),
    ribbon(
      "loop-outer",
      path("M0,-4.5 C10,-6.5 21,-9.5 32,-10.5 Q36.5,-10.5 36.5,-5 Q37,1.5 33,2.5 C22,4 11,5 0,5 Z"),
      outer,
    ),
    ribbon(
      "loop-inner",
      path(
        "M0,-4.5 C-10,-5.5 -20,-5.5 -31,-4.5 Q-35.5,-4 -35.5,1 Q-35.5,7.5 -31,8 C-21,8 -10,6 0,5 Z",
      ),
      inner,
    ),
    ribbon("knot", path("M-6,-7 Q0,-9 6,-8 Q7.5,0 6,7.5 Q0,9 -6,8 Q-7.5,0 -6,-7 Z"), {
      from: point(-6, 0),
      to: point(6, 0),
      stops: KNOT_SHEEN,
    }),
  ];
}

/** Distance from the ring's tab down to the middle of the knot. */
const BOW_DROP_MM = 40;

/** A fabric tab with a D-ring near the top edge. The butterfly bow hangs from it. */
export function dRingParts(id: string, centre: PointMm): BagPart[] {
  const { path } = placeAt(centre, 1);
  const tab: SurfacePart = {
    id: `${id}-tab`,
    type: "surface",
    colourRole: "body",
    shade: -0.12,
    usesMaterial: true,
    pathData: path("M-6,-10 L6,-10 L6,2 L-6,2 Z"),
  };
  const ring: HardwarePart = {
    id: `${id}-ring`,
    type: "hardware",
    metal: "silver",
    finish: "stroke",
    widthMm: 1.8,
    pathData: path("M-7.5,1 L7.5,1 C8.5,8 4,11 0,11 C-4,11 -8.5,8 -7.5,1 Z"),
  };
  return [ring, tab];
}

/**
 * The detachable bow of the large bag: wide satin with full loops and broad tails that spread
 * apart, clipped to the D-ring with a metal clasp. `ring` is the centre of that ring's tab.
 */
export function butterflyBowParts({ id, ring }: { id: string; ring: PointMm }): BagPart[] {
  const knot: PointMm = { xMm: ring.xMm, yMm: ring.yMm + BOW_DROP_MM };
  const { point, path } = placeAt(knot, 1);
  const ribbon = (
    suffix: string,
    pathData: string,
    sheen: RibbonPart["sheen"],
    options: { shade?: number; castsShadow?: boolean } = {},
  ): RibbonPart => ({
    id: `${id}-${suffix}`,
    type: "ribbon",
    colourRole: "bow",
    component: "bow",
    castsShadow: options.castsShadow ?? true,
    shade: options.shade ?? 0,
    sheen,
    pathData,
  });
  const metal = (suffix: string, finish: HardwarePart["finish"], template: string) =>
    ({
      id: `${id}-${suffix}`,
      type: "hardware",
      component: "bow",
      metal: "silver",
      finish,
      widthMm: finish === "fill" ? 0.6 : 1.5,
      pathData: path(template),
    }) satisfies HardwarePart;

  const halves = ([1, -1] as const).map((side) => {
    const name = side === 1 ? "right" : "left";
    const half = placeAt(knot, side);
    const loopSheen = { from: half.point(2, 0), to: half.point(45, -4), stops: LOOP_SHEEN };
    const foldSheen = { from: half.point(4, 0), to: half.point(30, 0), stops: FOLD_SHEEN };
    const fold = (suffix: string, template: string) =>
      ribbon(`${suffix}-${name}`, half.path(template), foldSheen, {
        shade: -0.22,
        castsShadow: false,
      });
    return {
      tail: ribbon(
        `tail-${name}`,
        half.path("M0,3 L9,1 C19,20 32,50 44,84 L13,102 C11,68 6,36 -2,8 Z"),
        { from: half.point(2, 4), to: half.point(28, 94), stops: TAIL_SHEEN },
        { shade: side === 1 ? 0 : -0.06 },
      ),
      tailFold: fold("tail-fold", "M4,8 C10,28 16,48 23,66 C14,48 8,30 3,12 Z"),
      loopBack: ribbon(
        `loop-back-${name}`,
        half.path(
          "M2,-4 C14,-9 28,-15 41,-18 Q46,-18 45.5,-12 C45,-3 46,6 48,13 Q49,19 43,18.5 C28,17 14,11 2,6 Z",
        ),
        loopSheen,
        { shade: -0.5 },
      ),
      loop: ribbon(
        `loop-${name}`,
        half.path(
          "M2,-6 C10,-13 24,-22 38,-24 Q43.5,-24.5 43.5,-19 C42.5,-9 43,3 45.5,12 Q46.5,17 41,17 " +
            "C27,17 12,12 2,6 Z",
        ),
        loopSheen,
      ),
      upperFold: fold("fold-upper", "M4,-3 C13,-8 21,-10 31,-10 C22,-7 14,-4 4,-1 Z"),
      lowerFold: fold("fold-lower", "M4,1 C14,1 23,4 34,8 C23,7 13,5 4,3.5 Z"),
    };
  });

  return [
    metal("clasp-loop", "stroke", "M-2.5,-19 C-5,-24 -4,-31 0,-31 C4,-31 4.5,-26 2.5,-22"),
    metal("clasp-body", "fill", "M-3,-20 L3,-20 L2,-13 L-2,-13 Z"),
    metal("clasp-ring", "stroke", "M-4,-9 C-4,-14.5 4,-14.5 4,-9 C4,-4 -4,-4 -4,-9 Z"),
    ...halves.flatMap(({ tail, tailFold }) => [tail, tailFold]),
    ...halves.flatMap(({ loopBack, loop, upperFold, lowerFold }) => [
      loopBack,
      loop,
      upperFold,
      lowerFold,
    ]),
    ribbon("knot", path("M-6.5,-6 Q0,-9 6.5,-6 Q9,0 6.5,7 Q0,10 -6.5,7 Q-9,0 -6.5,-6 Z"), {
      from: point(-7.5, 0),
      to: point(7.5, 0),
      stops: KNOT_SHEEN,
    }),
    ribbon(
      "knot-fold",
      path("M-2.5,-6 C-1,-2 -1,3 -2.5,7 C0.5,3 0.5,-2 -2.5,-6 Z"),
      { from: point(-3, 0), to: point(1, 0), stops: FOLD_SHEEN },
      { shade: -0.2, castsShadow: false },
    ),
  ];
}
