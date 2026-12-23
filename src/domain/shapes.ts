import type { SizeMm } from "./geometry";
import type { MerchandiseGeometry } from "./merchandise";
import type { PanelShape } from "./panel";

/** A path in millimetres, already sized to the item. */
export interface ShapePath {
  pathData: string;
  scaleX: number;
  scaleY: number;
}

/** Hearts are drawn in a 1 x 1 box. The same path serves badges and the heart pattern. */
export const UNIT_HEART_PATH =
  "M0.5 1 C0.36 0.86 0 0.62 0 0.3 C0 0.11 0.13 0 0.27 0 C0.37 0 0.46 0.06 0.5 0.16 " +
  "C0.54 0.06 0.63 0 0.73 0 C0.87 0 1 0.11 1 0.3 C1 0.62 0.64 0.86 0.5 1 Z";

export function rectanglePath(size: SizeMm): string {
  return `M0 0 H${size.widthMm} V${size.heightMm} H0 Z`;
}

export function roundedRectanglePath(size: SizeMm, cornerRadiusMm: number): string {
  const { widthMm: width, heightMm: height } = size;
  const radius = Math.min(cornerRadiusMm, width / 2, height / 2);
  const corner = (x: number, y: number) => `A${radius} ${radius} 0 0 1 ${x} ${y}`;
  return [
    `M${radius} 0 H${width - radius}`,
    corner(width, radius),
    `V${height - radius}`,
    corner(width - radius, height),
    `H${radius}`,
    corner(0, height - radius),
    `V${radius}`,
    corner(radius, 0),
    "Z",
  ].join(" ");
}

export function ellipsePath(size: SizeMm): string {
  const radiusX = size.widthMm / 2;
  const radiusY = size.heightMm / 2;
  const half = (x: number) => `A${radiusX} ${radiusY} 0 1 1 ${x} ${radiusY}`;
  return `M0 ${radiusY} ${half(size.widthMm)} ${half(0)} Z`;
}

export function panelPath(shape: PanelShape, size: SizeMm): string {
  switch (shape.type) {
    case "rectangle":
      return rectanglePath(size);
    case "rounded-rectangle":
      return roundedRectanglePath(size, shape.cornerRadiusMm);
    case "path":
      return shape.pathData;
  }
}

export function merchandisePath(geometry: MerchandiseGeometry, size: SizeMm): ShapePath {
  const unscaled = (pathData: string): ShapePath => ({ pathData, scaleX: 1, scaleY: 1 });
  const stretched = (pathData: string): ShapePath => ({
    pathData,
    scaleX: size.widthMm,
    scaleY: size.heightMm,
  });
  switch (geometry.type) {
    case "rectangle":
      return unscaled(rectanglePath(size));
    case "rounded-rectangle":
      return unscaled(roundedRectanglePath(size, geometry.cornerRadiusMm));
    case "ellipse":
      return unscaled(ellipsePath(size));
    case "heart":
      return stretched(UNIT_HEART_PATH);
    case "custom":
      return stretched(geometry.unitPath);
  }
}
