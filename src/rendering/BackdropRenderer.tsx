import type Konva from "konva";
import { Shape } from "react-konva";
import type { Backdrop } from "@/domain/backdrop";
import { UNIT_HEART_PATH } from "@/domain/shapes";
import type { PixelSize } from "./viewport";

interface BackdropRendererProps {
  backdrop: Backdrop;
  size: PixelSize;
  /** Width of one repeat of the heart pattern. */
  tilePx: number;
}

const MOTIF_COLOUR = "rgba(255, 255, 255, 0.6)";
/** Positions and sizes as shares of one tile, matching the backdrop of the editing pages. */
const HEARTS = [
  { x: 0.125, y: 0.14 },
  { x: 0.625, y: 0.64 },
];
const DOTS = [
  { x: 0.75, y: 0.25 },
  { x: 0.25, y: 0.75 },
];
const HEART_WIDTH = 0.25;
const HEART_HEIGHT = 0.22;
const DOT_RADIUS = 0.047;

/** Fills the picture behind the bag. */
export function BackdropRenderer({ backdrop, size, tilePx }: BackdropRendererProps) {
  const { colour, hasHearts } = backdrop;
  if (colour === null) {
    return null;
  }
  const paint = (konvaContext: Konva.Context) => {
    const context = konvaContext._context;
    context.save();
    context.fillStyle = colour;
    context.fillRect(0, 0, size.width, size.height);
    if (hasHearts) {
      paintMotifs(context, size, tilePx);
    }
    context.restore();
  };
  return <Shape sceneFunc={paint} listening={false} />;
}

function paintMotifs(context: CanvasRenderingContext2D, size: PixelSize, tilePx: number): void {
  const motifs = new Path2D();
  const heart = new Path2D(UNIT_HEART_PATH);
  for (let top = 0; top < size.height; top += tilePx) {
    for (let left = 0; left < size.width; left += tilePx) {
      for (const { x, y } of HEARTS) {
        const place = new DOMMatrix()
          .translate(left + x * tilePx, top + y * tilePx)
          .scale(HEART_WIDTH * tilePx, HEART_HEIGHT * tilePx);
        motifs.addPath(heart, place);
      }
      for (const { x, y } of DOTS) {
        const centreX = left + x * tilePx;
        const centreY = top + y * tilePx;
        motifs.moveTo(centreX + DOT_RADIUS * tilePx, centreY);
        motifs.arc(centreX, centreY, DOT_RADIUS * tilePx, 0, Math.PI * 2);
      }
    }
  }
  context.fillStyle = MOTIF_COLOUR;
  context.fill(motifs);
}
