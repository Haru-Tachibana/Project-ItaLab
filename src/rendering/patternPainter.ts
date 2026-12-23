import type { RectMm } from "@/domain/geometry";
import { generatePatternPositions, type PatternSettings } from "@/domain/pattern";
import { UNIT_HEART_PATH } from "@/domain/shapes";

/** Paints a repeating pattern. It works on any area and knows nothing about bags. */
export function paintPattern(
  context: CanvasRenderingContext2D,
  settings: PatternSettings,
  bounds: RectMm,
): void {
  const positions = generatePatternPositions(bounds, settings);
  if (positions.length === 0) {
    return;
  }
  const motif = createMotif(settings);
  const combined = new Path2D();
  for (const { xMm, yMm } of positions) {
    combined.addPath(motif, new DOMMatrix().translate(xMm, yMm).rotate(settings.rotationDegrees));
  }
  context.fillStyle = settings.colour;
  context.fill(combined);
}

/** One motif centred on the origin, in millimetres. */
function createMotif({ type, sizeMm }: PatternSettings): Path2D {
  const motif = new Path2D();
  if (type === "hearts") {
    const toMillimetres = new DOMMatrix().scale(sizeMm).translate(-0.5, -0.5);
    motif.addPath(new Path2D(UNIT_HEART_PATH), toMillimetres);
  } else {
    motif.arc(0, 0, sizeMm / 2, 0, Math.PI * 2);
  }
  return motif;
}
