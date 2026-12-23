import { describe, expect, it } from "vitest";
import { fillSlots, newSlotContent, nextEmptySlotId } from "./assignment";
import {
  applyCropGesture,
  clampCrop,
  coverSourceRect,
  cropScale,
  INITIAL_CROP,
  normaliseRotation,
  ZOOM_LIMITS,
  type PictureCrop,
} from "./crop";
import { matchesFilters, NO_LAYOUT_FILTERS, type LayoutSummary } from "./layoutSummary";

const image = { width: 400, height: 200 };
const frame = { width: 50, height: 80 };
const ANGLES = [-180, -90, -37, 0, 12, 45, 90, 133, 180];

/** Where each corner of the frame falls on the picture, as a share of its size. */
function frameCornersOnPicture(crop: PictureCrop) {
  const scale = cropScale(crop, image, frame);
  const radians = (-crop.rotationDegrees * Math.PI) / 180;
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([signX = 0, signY = 0]) => {
    const x = (signX * frame.width) / 2;
    const y = (signY * frame.height) / 2;
    return {
      x: crop.centreX + (x * Math.cos(radians) - y * Math.sin(radians)) / scale / image.width,
      y: crop.centreY + (x * Math.sin(radians) + y * Math.cos(radians)) / scale / image.height,
    };
  });
}

describe("crop", () => {
  it.each(ANGLES)("never shows an area outside the picture at %d degrees", (rotationDegrees) => {
    for (const centre of [0, 0.3, 1]) {
      const crop = clampCrop(
        { centreX: centre, centreY: 1 - centre, zoom: 1.4, rotationDegrees },
        image,
        frame,
      );
      for (const corner of frameCornersOnPicture(crop)) {
        expect(corner.x).toBeGreaterThanOrEqual(-1e-9);
        expect(corner.x).toBeLessThanOrEqual(1 + 1e-9);
        expect(corner.y).toBeGreaterThanOrEqual(-1e-9);
        expect(corner.y).toBeLessThanOrEqual(1 + 1e-9);
      }
    }
  });

  it("moves the picture with the pointer, whatever its rotation", () => {
    const upright = { ...INITIAL_CROP, zoom: 4 };
    const drag = { from: { x: 0, y: 0 }, to: { x: 5, y: 0 }, scaleBy: 1 };
    const moved = applyCropGesture(upright, image, frame, drag);
    expect(moved.centreX).toBeLessThan(0.5);
    expect(moved.centreY).toBeCloseTo(0.5);

    const turned = applyCropGesture({ ...upright, rotationDegrees: 90 }, image, frame, drag);
    expect(turned.centreX).toBeCloseTo(0.5);
    expect(turned.centreY).toBeGreaterThan(0.5);
  });

  it("keeps the point between two fingers in place while pinching", () => {
    const start = { ...INITIAL_CROP, zoom: 3, rotationDegrees: 90 };
    const point = { x: 6, y: -4 };
    const zoomed = applyCropGesture(start, image, frame, { from: point, to: point, scaleBy: 1.5 });
    expect(zoomed.zoom).toBeCloseTo(4.5);
    // At 90 degrees, right on the frame is up on the picture and down is right.
    const under = (crop: PictureCrop) => {
      const scale = cropScale(crop, image, frame);
      return {
        x: crop.centreX + point.y / scale / image.width,
        y: crop.centreY - point.x / scale / image.height,
      };
    };
    expect(under(zoomed).x).toBeCloseTo(under(start).x);
    expect(under(zoomed).y).toBeCloseTo(under(start).y);
  });

  it("limits the zoom", () => {
    const at = { x: 0, y: 0 };
    const zoomTo = (scaleBy: number) =>
      applyCropGesture(INITIAL_CROP, image, frame, { from: at, to: at, scaleBy }).zoom;
    expect(zoomTo(0.1)).toBe(ZOOM_LIMITS.min);
    expect(zoomTo(100)).toBe(ZOOM_LIMITS.max);
  });

  it("wraps rotation around a full circle", () => {
    expect(normaliseRotation(180)).toBe(180);
    expect(normaliseRotation(270)).toBe(-90);
    expect(normaliseRotation(-190)).toBe(170);
  });

  it("centres a picture in a slot of another shape", () => {
    expect(coverSourceRect(image, 1)).toEqual({ x: 100, y: 0, width: 200, height: 200 });
    expect(coverSourceRect(image, 4)).toEqual({ x: 0, y: 50, width: 400, height: 100 });
  });
});

describe("assignment", () => {
  const slotIds = ["a", "b", "c"];

  it("repeats one image and alternates several", () => {
    const used = (assetIds: string[]) =>
      slotIds.map((slotId) => fillSlots(slotIds, assetIds)[slotId]?.assetId);
    expect(used(["x"])).toEqual(["x", "x", "x"]);
    expect(used(["x", "y"])).toEqual(["x", "y", "x"]);
    expect(fillSlots(slotIds, [])).toEqual({});
  });

  it("finds the next empty slot and wraps around", () => {
    const content = { b: newSlotContent("x") };
    expect(nextEmptySlotId(slotIds, content, "a")).toBe("c");
    expect(nextEmptySlotId(slotIds, content, "c")).toBe("a");
    expect(nextEmptySlotId(slotIds, fillSlots(slotIds, ["x"]), "a")).toBeNull();
  });
});

describe("matchesFilters", () => {
  const summary = {
    slots: Array.from({ length: 5 }),
    categories: ["card", "polaroid"],
    style: "mixed",
    orientation: "both",
  } as unknown as LayoutSummary;

  it("requires every chosen filter to match", () => {
    expect(matchesFilters(summary, NO_LAYOUT_FILTERS)).toBe(true);
    expect(matchesFilters(summary, { ...NO_LAYOUT_FILTERS, category: "polaroid" })).toBe(true);
    expect(matchesFilters(summary, { ...NO_LAYOUT_FILTERS, slotCount: "some" })).toBe(true);
    expect(
      matchesFilters(summary, { ...NO_LAYOUT_FILTERS, category: "card", style: "uniform" }),
    ).toBe(false);
    expect(matchesFilters(summary, { ...NO_LAYOUT_FILTERS, slotCount: "few" })).toBe(false);
    expect(matchesFilters(summary, { ...NO_LAYOUT_FILTERS, orientation: "portrait" })).toBe(false);
  });
});
