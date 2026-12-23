import Konva from "konva";
import type { RectMm } from "@/domain/geometry";

const boundsByPath = new Map<string, RectMm>();

/** Bounding box of an SVG path. Paths come from static configuration, so results are cached. */
export function pathBounds(pathData: string): RectMm {
  const cached = boundsByPath.get(pathData);
  if (cached) {
    return cached;
  }
  const rect = new Konva.Path({ data: pathData }).getSelfRect();
  const bounds = { xMm: rect.x, yMm: rect.y, widthMm: rect.width, heightMm: rect.height };
  boundsByPath.set(pathData, bounds);
  return bounds;
}
