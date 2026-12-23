import { describe, expect, it } from "vitest";
import { fillSlots, newSlotContent, nextEmptySlotId } from "./assignment";
import { clampCrop, cropSourceRect, DEFAULT_CROP } from "./crop";
import { matchesFilters, NO_LAYOUT_FILTERS, type LayoutSummary } from "./layoutSummary";

const wideImage = { width: 400, height: 200 };

describe("cropSourceRect", () => {
  it("covers the target without distortion", () => {
    expect(cropSourceRect(wideImage, 1, DEFAULT_CROP)).toEqual({
      x: 100,
      y: 0,
      width: 200,
      height: 200,
    });
    expect(cropSourceRect(wideImage, 4, DEFAULT_CROP)).toEqual({
      x: 0,
      y: 50,
      width: 400,
      height: 100,
    });
  });

  it("shows a smaller part when zoomed", () => {
    const rect = cropSourceRect(wideImage, 1, { ...DEFAULT_CROP, zoom: 2 });
    expect(rect).toEqual({ x: 150, y: 50, width: 100, height: 100 });
  });

  it("selects the same part at any resolution", () => {
    const crop = { centreX: 0.4, centreY: 0.6, zoom: 1.5 };
    const small = cropSourceRect(wideImage, 0.7, crop);
    const large = cropSourceRect({ width: 4000, height: 2000 }, 0.7, crop);
    expect(large.x).toBeCloseTo(small.x * 10);
    expect(large.y).toBeCloseTo(small.y * 10);
    expect(large.width).toBeCloseTo(small.width * 10);
  });

  it("never leaves the image", () => {
    const crop = clampCrop({ centreX: 0, centreY: 1, zoom: 1 }, wideImage, 1);
    expect(crop).toEqual({ centreX: 0.25, centreY: 0.5, zoom: 1 });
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
