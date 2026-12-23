/** All measurements in the domain are physical millimetres. */
export interface SizeMm {
  widthMm: number;
  heightMm: number;
}

export interface PointMm {
  xMm: number;
  yMm: number;
}

export interface RectMm extends PointMm, SizeMm {}

export interface InsetsMm {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Tolerance that absorbs floating point error in layout arithmetic. */
export const GEOMETRY_TOLERANCE_MM = 0.01;

export function insetRect(size: SizeMm, insets: InsetsMm): RectMm {
  return {
    xMm: insets.left,
    yMm: insets.top,
    widthMm: size.widthMm - insets.left - insets.right,
    heightMm: size.heightMm - insets.top - insets.bottom,
  };
}

/** Bounding box of a rectangle after rotating it around its own centre. */
export function rotatedBounds(rect: RectMm, rotationDegrees: number): RectMm {
  const radians = (rotationDegrees * Math.PI) / 180;
  const cosine = Math.abs(Math.cos(radians));
  const sine = Math.abs(Math.sin(radians));
  const widthMm = rect.widthMm * cosine + rect.heightMm * sine;
  const heightMm = rect.widthMm * sine + rect.heightMm * cosine;
  return {
    xMm: rect.xMm + (rect.widthMm - widthMm) / 2,
    yMm: rect.yMm + (rect.heightMm - heightMm) / 2,
    widthMm,
    heightMm,
  };
}

export function containsRect(outer: RectMm, inner: RectMm): boolean {
  return (
    inner.xMm >= outer.xMm - GEOMETRY_TOLERANCE_MM &&
    inner.yMm >= outer.yMm - GEOMETRY_TOLERANCE_MM &&
    inner.xMm + inner.widthMm <= outer.xMm + outer.widthMm + GEOMETRY_TOLERANCE_MM &&
    inner.yMm + inner.heightMm <= outer.yMm + outer.heightMm + GEOMETRY_TOLERANCE_MM
  );
}

export function rectsOverlap(first: RectMm, second: RectMm): boolean {
  const overlapX =
    Math.min(first.xMm + first.widthMm, second.xMm + second.widthMm) -
    Math.max(first.xMm, second.xMm);
  const overlapY =
    Math.min(first.yMm + first.heightMm, second.yMm + second.heightMm) -
    Math.max(first.yMm, second.yMm);
  return overlapX > GEOMETRY_TOLERANCE_MM && overlapY > GEOMETRY_TOLERANCE_MM;
}
