import { describe, expect, it } from "vitest";
import { moveView, viewOfPart, viewportOf, WORKSPACE_ZOOM, wholeDrawing } from "./workspaceView";

const FRAME = {
  area: { xMm: -50, yMm: -100, widthMm: 400, heightMm: 400 },
  box: { width: 800, height: 600 },
  paddingPx: 0,
};

describe("workspace view", () => {
  it("shows the whole drawing in the middle", () => {
    const viewport = viewportOf(wholeDrawing(FRAME), FRAME);
    expect(viewport.pixelsPerMm).toBe(1.5);
    expect(viewport.offsetX + -50 * 1.5).toBeCloseTo(100);
    expect(viewport.offsetY + -100 * 1.5).toBeCloseTo(0);
  });

  it("keeps the point under the pointer still while zooming", () => {
    const point = { x: 430, y: 280 };
    const start = moveView(wholeDrawing(FRAME), FRAME, {
      from: { x: 400, y: 300 },
      to: { x: 400, y: 300 },
      scaleBy: 3,
    });
    const before = viewportOf(start, FRAME);
    const after = viewportOf(
      moveView(start, FRAME, { from: point, to: point, scaleBy: 1.5 }),
      FRAME,
    );
    const underPointer = (viewport: typeof before) => [
      (point.x - viewport.offsetX) / viewport.pixelsPerMm,
      (point.y - viewport.offsetY) / viewport.pixelsPerMm,
    ];
    const [x = 0, y = 0] = underPointer(before);
    expect(underPointer(after)[0]).toBeCloseTo(x);
    expect(underPointer(after)[1]).toBeCloseTo(y);
  });

  it("never moves past the edge of the drawing or beyond the zoom limits", () => {
    const from = { x: 400, y: 300 };
    const zoomed = moveView(wholeDrawing(FRAME), FRAME, { from, to: from, scaleBy: 100 });
    expect(zoomed.zoom).toBe(WORKSPACE_ZOOM.max);
    const moved = moveView(zoomed, FRAME, { from, to: { x: 99999, y: 99999 }, scaleBy: 1 });
    const viewport = viewportOf(moved, FRAME);
    expect(viewport.offsetX + FRAME.area.xMm * viewport.pixelsPerMm).toBeCloseTo(0);
    expect(viewport.offsetY + FRAME.area.yMm * viewport.pixelsPerMm).toBeCloseTo(0);
    expect(moveView(zoomed, FRAME, { from, to: from, scaleBy: 0.001 })).toEqual(
      wholeDrawing(FRAME),
    );
  });

  it("brings one part close", () => {
    const part = { xMm: 50, yMm: 50, widthMm: 200, heightMm: 100 };
    const view = viewOfPart(part, FRAME);
    expect(view.centre).toEqual({ xMm: 150, yMm: 100 });
    expect(viewportOf(view, FRAME).pixelsPerMm).toBeCloseTo(4);
  });
});
