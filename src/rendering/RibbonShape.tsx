import type Konva from "konva";
import { useMemo } from "react";
import { Shape } from "react-konva";
import type { RibbonPart } from "@/domain/bag";
import { satinShadow } from "@/domain/colour";
import { addSheenStops } from "./materialPainter";

interface RibbonShapeProps {
  part: RibbonPart;
  /** The colour before the part's own shade. */
  colour: string;
  onSelect?: () => void;
}

/** Widening strokes add up to a soft shadow. Canvas blur is slow and differs between browsers. */
const SHADOW_STROKES_MM = [1, 2.6, 4.4, 6.4];
const SHADOW_COLOUR = "rgba(34, 22, 26, 0.075)";
const SHADOW_OFFSET_MM = { x: 0.5, y: 1.3 };

/** The woven border along both sides of a ribbon catches the light. */
const SELVAGE_WIDTH_MM = 2.6;
const SELVAGE_COLOUR = "rgba(255, 255, 255, 0.2)";
const EDGE_WIDTH_MM = 0.7;
const EDGE_OPACITY = 0.6;

/** One piece of satin ribbon: shadow, colour, light, woven border and edge. */
export function RibbonShape({ part, colour, onSelect }: RibbonShapeProps) {
  const { pathData, sheen, castsShadow, shade = 0 } = part;
  const path = useMemo(() => new Path2D(pathData), [pathData]);

  const paint = (konvaContext: Konva.Context) => {
    const context = konvaContext._context;
    context.save();
    context.lineJoin = "round";
    if (castsShadow) {
      paintShadow(context, path);
    }
    const shadow = satinShadow(colour);
    context.fillStyle = colour;
    context.fill(path);
    if (shade < 0) {
      context.save();
      context.globalAlpha *= -shade;
      context.fillStyle = shadow;
      context.fill(path);
      context.restore();
    }
    const { from, to } = sheen;
    const gradient = context.createLinearGradient(from.xMm, from.yMm, to.xMm, to.yMm);
    addSheenStops(gradient, sheen.stops, shadow);
    context.fillStyle = gradient;
    context.fill(path);
    if (castsShadow) {
      paintEdges(context, path, shadow);
    }
    context.restore();
  };

  const paintHitArea = (konvaContext: Konva.Context, shape: Konva.Shape) => {
    const context = konvaContext._context;
    context.fillStyle = shape.colorKey;
    context.fill(path);
  };

  return (
    <Shape
      sceneFunc={paint}
      hitFunc={paintHitArea}
      listening={onSelect !== undefined}
      preventDefault={false}
      onClick={onSelect}
      onTap={onSelect}
    />
  );
}

function paintShadow(context: CanvasRenderingContext2D, path: Path2D): void {
  context.save();
  context.translate(SHADOW_OFFSET_MM.x, SHADOW_OFFSET_MM.y);
  context.strokeStyle = SHADOW_COLOUR;
  for (const width of SHADOW_STROKES_MM) {
    context.lineWidth = width;
    context.stroke(path);
  }
  context.restore();
}

function paintEdges(context: CanvasRenderingContext2D, path: Path2D, shadow: string): void {
  context.save();
  context.clip(path);
  context.strokeStyle = SELVAGE_COLOUR;
  context.lineWidth = SELVAGE_WIDTH_MM;
  context.stroke(path);
  context.restore();
  context.globalAlpha *= EDGE_OPACITY;
  context.strokeStyle = shadow;
  context.lineWidth = EDGE_WIDTH_MM;
  context.stroke(path);
}
