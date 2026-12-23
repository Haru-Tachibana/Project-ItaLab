import type Konva from "konva";
import { useMemo } from "react";
import { Shape } from "react-konva";
import type { MaterialDefinition } from "@/domain/material";
import type { PatternSettings } from "@/domain/pattern";
import { shadeColour } from "@/domain/colour";
import { paintMaterial } from "./materialPainter";
import { pathBounds } from "./pathBounds";
import { paintPattern } from "./patternPainter";

interface SurfaceShapeProps {
  pathData: string;
  colour: string;
  material?: MaterialDefinition;
  pattern?: PatternSettings;
  /** Makes the area clickable. */
  onSelect?: () => void;
}

const EDGE_WIDTH_MM = 1.2;
const EDGE_SHADE = -0.35;
const PLAIN_EDGE_OPACITY = 0.25;

/** A filled area: colour, then pattern, then the material's sheen and texture, then its edge. */
export function SurfaceShape({ pathData, colour, material, pattern, onSelect }: SurfaceShapeProps) {
  const path = useMemo(() => new Path2D(pathData), [pathData]);

  const paint = (konvaContext: Konva.Context) => {
    const context = konvaContext._context;
    const bounds = pathBounds(pathData);
    context.save();
    context.save();
    context.clip(path);
    context.save();
    context.globalAlpha *= material?.opacity ?? 1;
    context.fillStyle = colour;
    context.fillRect(bounds.xMm, bounds.yMm, bounds.widthMm, bounds.heightMm);
    context.restore();
    if (pattern) {
      paintPattern(context, pattern, bounds);
    }
    if (material) {
      paintMaterial(context, material, bounds, colour);
    }
    context.restore();
    context.globalAlpha *= material?.edgeOpacity ?? PLAIN_EDGE_OPACITY;
    context.strokeStyle = shadeColour(colour, EDGE_SHADE);
    context.lineWidth = EDGE_WIDTH_MM;
    context.stroke(path);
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
