import type { PointMm, RectMm } from "@/domain/geometry";
import { fitViewport, type PixelSize, type Viewport } from "./viewport";

/** What the workspace shows: how close, and which point is in the middle. */
export interface WorkspaceView {
  /** 1 shows the whole drawing. */
  zoom: number;
  centre: PointMm;
}

/** The drawing and the box on screen that shows it. */
export interface WorkspaceFrame {
  area: RectMm;
  box: PixelSize;
  paddingPx: number;
}

export interface PixelPoint {
  x: number;
  y: number;
}

/** Whatever was at `from` ends up at `to`. Both are measured from the box's top-left corner. */
export interface ViewGesture {
  from: PixelPoint;
  to: PixelPoint;
  scaleBy: number;
}

export const WORKSPACE_ZOOM = { min: 1, max: 8, buttonStep: 1.4 } as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function fittedPixelsPerMm({ area, box, paddingPx }: WorkspaceFrame): number {
  return fitViewport(area, box, paddingPx).pixelsPerMm;
}

export function wholeDrawing({ area }: WorkspaceFrame): WorkspaceView {
  return {
    zoom: WORKSPACE_ZOOM.min,
    centre: { xMm: area.xMm + area.widthMm / 2, yMm: area.yMm + area.heightMm / 2 },
  };
}

/** Keeps the middle of the view where the drawing still fills the box, or centres the drawing. */
function clampAlongAxis(centre: number, start: number, length: number, visible: number): number {
  return visible >= length
    ? start + length / 2
    : clamp(centre, start + visible / 2, start + length - visible / 2);
}

export function clampView(view: WorkspaceView, frame: WorkspaceFrame): WorkspaceView {
  const { area, box } = frame;
  const zoom = clamp(view.zoom, WORKSPACE_ZOOM.min, WORKSPACE_ZOOM.max);
  const pixelsPerMm = fittedPixelsPerMm(frame) * zoom;
  return {
    zoom,
    centre: {
      xMm: clampAlongAxis(view.centre.xMm, area.xMm, area.widthMm, box.width / pixelsPerMm),
      yMm: clampAlongAxis(view.centre.yMm, area.yMm, area.heightMm, box.height / pixelsPerMm),
    },
  };
}

export function viewportOf(view: WorkspaceView, frame: WorkspaceFrame): Viewport {
  const { zoom, centre } = clampView(view, frame);
  const pixelsPerMm = fittedPixelsPerMm(frame) * zoom;
  return {
    pixelsPerMm,
    offsetX: frame.box.width / 2 - centre.xMm * pixelsPerMm,
    offsetY: frame.box.height / 2 - centre.yMm * pixelsPerMm,
  };
}

/** Applies a drag, pinch or wheel movement. */
export function moveView(
  view: WorkspaceView,
  frame: WorkspaceFrame,
  { from, to, scaleBy }: ViewGesture,
): WorkspaceView {
  const before = viewportOf(view, frame);
  const zoom = clamp(view.zoom * scaleBy, WORKSPACE_ZOOM.min, WORKSPACE_ZOOM.max);
  const pixelsPerMm = fittedPixelsPerMm(frame) * zoom;
  const { box } = frame;
  return clampView(
    {
      zoom,
      centre: {
        xMm: (from.x - before.offsetX) / before.pixelsPerMm + (box.width / 2 - to.x) / pixelsPerMm,
        yMm: (from.y - before.offsetY) / before.pixelsPerMm + (box.height / 2 - to.y) / pixelsPerMm,
      },
    },
    frame,
  );
}

/** Brings one part of the drawing as close as the box allows. */
export function viewOfPart(part: RectMm, frame: WorkspaceFrame): WorkspaceView {
  const { box, paddingPx } = frame;
  return clampView(
    {
      zoom: fitViewport(part, box, paddingPx).pixelsPerMm / fittedPixelsPerMm(frame),
      centre: { xMm: part.xMm + part.widthMm / 2, yMm: part.yMm + part.heightMm / 2 },
    },
    frame,
  );
}
