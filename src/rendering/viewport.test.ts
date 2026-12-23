import { describe, expect, it } from "vitest";
import { fitViewport } from "./viewport";

describe("fitViewport", () => {
  it("centres content and keeps its proportions", () => {
    const area = { xMm: 0, yMm: 0, widthMm: 100, heightMm: 50 };
    expect(fitViewport(area, { width: 200, height: 200 })).toEqual({
      pixelsPerMm: 2,
      offsetX: 0,
      offsetY: 50,
    });
  });

  it("accounts for content that starts at a negative position", () => {
    const area = { xMm: -10, yMm: -20, widthMm: 100, heightMm: 100 };
    const viewport = fitViewport(area, { width: 120, height: 120 }, 10);
    expect(area.xMm * viewport.pixelsPerMm + viewport.offsetX).toBe(10);
    expect(area.yMm * viewport.pixelsPerMm + viewport.offsetY).toBe(10);
  });
});
