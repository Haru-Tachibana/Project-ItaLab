import { describe, expect, it } from "vitest";
import { merchandiseRegistry } from "@/config/merchandise";
import { panelRegistry } from "@/config/panels";
import { placeArtwork } from "./artwork";
import {
  findPlaceFor,
  fitsAtAnyAngle,
  fittingOrientation,
  itemBounds,
  keepInside,
  restack,
  type PlacedItem,
} from "./customArrangement";
import type { MerchandiseInstance } from "./design";
import { containsRect, rectsOverlap } from "./geometry";
import { usableArea } from "./panel";

const AREA = { xMm: 0, yMm: 20, widthMm: 275, heightMm: 190 };

function item(changes: Partial<PlacedItem> = {}): PlacedItem {
  return {
    xMm: 50,
    yMm: 50,
    widthMm: 54,
    heightMm: 86,
    rotationDegrees: 0,
    geometry: { type: "rectangle" },
    ...changes,
  };
}

describe("free arrangement", () => {
  it("moves an item back inside the usable area", () => {
    expect(keepInside(AREA, item({ xMm: -30, yMm: 0 }))).toEqual({ xMm: 0, yMm: 20 });
    expect(keepInside(AREA, item({ xMm: 900, yMm: 900 }))).toEqual({ xMm: 221, yMm: 124 });
    expect(keepInside(AREA, item())).toEqual({ xMm: 50, yMm: 50 });
  });

  it("counts the corners of a turned item", () => {
    const turned = item({ xMm: 0, yMm: 20, rotationDegrees: 30 });
    const position = keepInside(AREA, turned);
    expect(position).not.toBeNull();
    expect(containsRect(AREA, itemBounds({ ...turned, ...position }))).toBe(true);
  });

  it("refuses an angle at which the item is too large", () => {
    const large = item({ widthMm: 127, heightMm: 178, rotationDegrees: 45 });
    expect(keepInside(AREA, large)).toBeNull();
    expect(fitsAtAnyAngle(AREA, large)).toBe(false);
    expect(fitsAtAnyAngle(AREA, item())).toBe(true);
  });

  it("lets a round badge turn freely in a corner", () => {
    const badge = item({ widthMm: 58, heightMm: 58, geometry: { type: "ellipse" } });
    const cornered = { ...badge, xMm: 0, yMm: 20, rotationDegrees: 45 };
    expect(keepInside(AREA, cornered)).toEqual({ xMm: 0, yMm: 20 });
  });

  it("finds room without overlap until the panel is full", () => {
    const placed: PlacedItem[] = [];
    for (let count = 0; count < 12; count += 1) {
      const badge = item({ widthMm: 58, heightMm: 58 });
      const next = { ...badge, ...findPlaceFor(badge, AREA, placed) };
      expect(placed.some((other) => rectsOverlap(other, next))).toBe(false);
      placed.push(next);
    }
    const thirteenth = { ...item(), ...findPlaceFor(item(), AREA, placed) };
    expect(containsRect(AREA, thirteenth)).toBe(true);
  });

  it("has an orientation for every item on every panel", () => {
    for (const panel of panelRegistry.all) {
      for (const definition of merchandiseRegistry.all) {
        expect(fittingOrientation(usableArea(panel), definition), definition.id).not.toBeNull();
      }
    }
  });

  it("restacks one item and keeps the order of the others", () => {
    const instances = ["a", "b", "c"].map((id, zIndex) => ({ id, zIndex }) as MerchandiseInstance);
    const ids = (destination: "front" | "back", id: string) =>
      restack(instances, id, destination).map((instance) => instance.id);
    expect(ids("front", "a")).toEqual(["b", "c", "a"]);
    expect(ids("back", "c")).toEqual(["c", "a", "b"]);
  });
});

describe("full-panel artwork", () => {
  const image = { width: 1000, height: 1000 };
  const panel = { widthMm: 300, heightMm: 200 };

  it("covers the panel by cutting the picture", () => {
    const { source, destination } = placeArtwork(image, panel, "cover");
    expect(destination).toEqual({ xMm: 0, yMm: 0, widthMm: 300, heightMm: 200 });
    expect(source.width / source.height).toBeCloseTo(1.5);
  });

  it("shows the whole picture undistorted when contained", () => {
    const { source, destination } = placeArtwork(image, panel, "contain");
    expect(source).toEqual({ x: 0, y: 0, ...image });
    expect(destination).toEqual({ xMm: 50, yMm: 0, widthMm: 200, heightMm: 200 });
  });

  it("uses the whole picture and the whole panel when stretched", () => {
    const { source, destination } = placeArtwork(image, panel, "stretch");
    expect(source).toMatchObject(image);
    expect(destination).toMatchObject(panel);
  });
});
