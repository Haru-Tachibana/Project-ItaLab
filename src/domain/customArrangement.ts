import type { MerchandiseInstance } from "./design";
import {
  containsRect,
  rectsOverlap,
  rotatedBounds,
  type PointMm,
  type RectMm,
  type SizeMm,
} from "./geometry";
import type { FindMerchandise, MerchandiseSlot } from "./layout";
import {
  merchandiseFootprint,
  type MerchandiseDefinition,
  type MerchandiseGeometry,
  type Orientation,
} from "./merchandise";

/** An item at a position and angle. The position is its top-left corner before rotation. */
export interface PlacedItem extends RectMm {
  geometry: MerchandiseGeometry;
  rotationDegrees: number;
}

/** Distance between the positions tried when looking for room for a new item. */
const SEARCH_STEP_MM = 2;
/** On a full panel, each new item lands a little further along, so none hides another exactly. */
const CASCADE_STEP_MM = 8;
const CASCADE_LENGTH = 6;
/** Positions are kept to a tenth of a millimetre, far finer than anyone can place by hand. */
const POSITION_PRECISION = 10;

/** The space an item takes up. Turning a round badge does not make it any larger. */
export function itemBounds(item: PlacedItem): RectMm {
  if (item.geometry.type !== "ellipse") {
    return rotatedBounds(item, item.rotationDegrees);
  }
  const radians = (item.rotationDegrees * Math.PI) / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  const widthMm = Math.hypot(item.widthMm * cosine, item.heightMm * sine);
  const heightMm = Math.hypot(item.widthMm * sine, item.heightMm * cosine);
  return {
    xMm: item.xMm + (item.widthMm - widthMm) / 2,
    yMm: item.yMm + (item.heightMm - heightMm) / 2,
    widthMm,
    heightMm,
  };
}

function roundPosition(value: number): number {
  return Math.round(value * POSITION_PRECISION) / POSITION_PRECISION;
}

function shiftInto(start: number, length: number, areaStart: number, areaLength: number): number {
  const furthest = areaStart + areaLength - length;
  return Math.max(areaStart, Math.min(start, furthest)) - start;
}

/** The nearest position that keeps the item inside the area. Null when it is too large to fit. */
export function keepInside(area: RectMm, item: PlacedItem): PointMm | null {
  const bounds = itemBounds(item);
  const position = {
    xMm: item.xMm + shiftInto(bounds.xMm, bounds.widthMm, area.xMm, area.widthMm),
    yMm: item.yMm + shiftInto(bounds.yMm, bounds.heightMm, area.yMm, area.heightMm),
  };
  if (!containsRect(area, itemBounds({ ...item, ...position }))) {
    return null;
  }
  const rounded = { xMm: roundPosition(position.xMm), yMm: roundPosition(position.yMm) };
  // Rounding must not push an item that touches the edge over it.
  return containsRect(area, itemBounds({ ...item, ...rounded })) ? rounded : position;
}

/** True when the item fits the area at every angle. */
export function fitsAtAnyAngle(area: SizeMm, item: PlacedItem): boolean {
  const { widthMm, heightMm, geometry } = item;
  const longest =
    geometry.type === "ellipse" ? Math.max(widthMm, heightMm) : Math.hypot(widthMm, heightMm);
  return longest <= Math.min(area.widthMm, area.heightMm);
}

/** The first orientation in which the item fits the area without being turned. */
export function fittingOrientation(
  area: SizeMm,
  definition: MerchandiseDefinition,
): Orientation | null {
  const fits = (orientation: Orientation) => {
    const size = merchandiseFootprint(definition, orientation);
    return size.widthMm <= area.widthMm && size.heightMm <= area.heightMm;
  };
  return definition.orientations.find(fits) ?? null;
}

/** An empty place for a new item, searched row by row. A full panel stacks it near the middle. */
export function findPlaceFor(size: SizeMm, area: RectMm, items: readonly PlacedItem[]): PointMm {
  const occupied = items.map(itemBounds);
  const right = area.xMm + area.widthMm - size.widthMm;
  const bottom = area.yMm + area.heightMm - size.heightMm;
  for (let yMm = area.yMm; yMm <= bottom; yMm += SEARCH_STEP_MM) {
    for (let xMm = area.xMm; xMm <= right; xMm += SEARCH_STEP_MM) {
      const candidate = { ...size, xMm, yMm };
      if (!occupied.some((bounds) => rectsOverlap(bounds, candidate))) {
        return { xMm, yMm };
      }
    }
  }
  const offset = (items.length % CASCADE_LENGTH) * CASCADE_STEP_MM;
  return {
    xMm: Math.min((area.xMm + right) / 2 + offset, right),
    yMm: Math.min((area.yMm + bottom) / 2 + offset, bottom),
  };
}

/** An instance with its size resolved, in the same form as a slot of a predefined layout. */
export function resolveInstance(
  instance: MerchandiseInstance,
  findMerchandise: FindMerchandise,
): MerchandiseSlot {
  const definition = findMerchandise(instance.definitionId);
  return {
    id: instance.id,
    definitionId: instance.definitionId,
    category: definition.category,
    geometry: definition.geometry,
    orientation: instance.orientation,
    rotationDegrees: instance.rotationDegrees,
    ...instance.position,
    ...merchandiseFootprint(definition, instance.orientation),
  };
}

/** Later items are drawn on top. */
export function inStackingOrder(instances: readonly MerchandiseInstance[]): MerchandiseInstance[] {
  return [...instances].sort((first, second) => first.zIndex - second.zIndex);
}

export function nextZIndex(instances: readonly MerchandiseInstance[]): number {
  return Math.max(-1, ...instances.map((instance) => instance.zIndex)) + 1;
}

/** Moves one item to the top or bottom and renumbers the others in their existing order. */
export function restack(
  instances: readonly MerchandiseInstance[],
  instanceId: string,
  destination: "front" | "back",
): MerchandiseInstance[] {
  const ordered = inStackingOrder(instances);
  const moved = ordered.filter((instance) => instance.id === instanceId);
  const others = ordered.filter((instance) => instance.id !== instanceId);
  const restacked = destination === "front" ? [...others, ...moved] : [...moved, ...others];
  return restacked.map((instance, zIndex) =>
    instance.zIndex === zIndex ? instance : { ...instance, zIndex },
  );
}
