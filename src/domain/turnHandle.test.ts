import { describe, expect, it } from "vitest";
import { angleTowards, turnHandlePosition } from "./turnHandle";

const ITEM = { xMm: 100, yMm: 100, widthMm: 40, heightMm: 60, rotationDegrees: 0 };

describe("turning handle", () => {
  it("sits beside the item and follows it around", () => {
    expect(turnHandlePosition(ITEM, "top", 10)).toEqual({ xMm: 120, yMm: 90 });
    expect(turnHandlePosition(ITEM, "bottom", 10)).toEqual({ xMm: 120, yMm: 170 });
    const turned = turnHandlePosition({ ...ITEM, rotationDegrees: 90 }, "top", 10);
    expect(turned.xMm).toBeCloseTo(160);
    expect(turned.yMm).toBeCloseTo(130);
  });

  it.each(["top", "bottom"] as const)("reads back the angle of the %s handle", (side) => {
    for (const rotationDegrees of [-170, -100, -20, 0, 30, 90, 160]) {
      const handle = turnHandlePosition({ ...ITEM, rotationDegrees }, side, 10);
      expect(angleTowards(ITEM, side, handle)).toBe(rotationDegrees);
    }
  });

  it("settles on multiples of 45 degrees", () => {
    const near = turnHandlePosition({ ...ITEM, rotationDegrees: 47 }, "top", 10);
    expect(angleTowards(ITEM, "top", near)).toBe(45);
  });
});
