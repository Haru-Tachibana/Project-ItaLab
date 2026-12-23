import { normaliseRotation } from "./crop";
import type { PointMm, RectMm } from "./geometry";

/** The side of an item, before it is turned, on which its turning handle sits. */
export type HandleSide = "top" | "bottom";

const SNAP_STEP_DEGREES = 45;
const SNAP_RANGE_DEGREES = 4;

function centreOf(item: RectMm): PointMm {
  return { xMm: item.xMm + item.widthMm / 2, yMm: item.yMm + item.heightMm / 2 };
}

/** Where the handle is, once the item has been turned around its centre. */
export function turnHandlePosition(
  item: RectMm & { rotationDegrees: number },
  side: HandleSide,
  gapMm: number,
): PointMm {
  const centre = centreOf(item);
  const reach = (item.heightMm / 2 + gapMm) * (side === "top" ? 1 : -1);
  const radians = (item.rotationDegrees * Math.PI) / 180;
  return {
    xMm: centre.xMm + Math.sin(radians) * reach,
    yMm: centre.yMm - Math.cos(radians) * reach,
  };
}

/** The angle that points the handle at the pointer. It settles on multiples of 45 degrees. */
export function angleTowards(item: RectMm, side: HandleSide, pointer: PointMm): number {
  const centre = centreOf(item);
  const direction =
    (Math.atan2(pointer.xMm - centre.xMm, centre.yMm - pointer.yMm) * 180) / Math.PI;
  const degrees = normaliseRotation(Math.round(direction) + (side === "top" ? 0 : 180));
  const nearestStep = Math.round(degrees / SNAP_STEP_DEGREES) * SNAP_STEP_DEGREES;
  return Math.abs(degrees - nearestStep) <= SNAP_RANGE_DEGREES ? nearestStep : degrees;
}
