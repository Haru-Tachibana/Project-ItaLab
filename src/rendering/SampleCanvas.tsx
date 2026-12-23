import { useEffect, useRef } from "react";
import type { MaterialDefinition } from "@/domain/material";
import type { PatternSettings } from "@/domain/pattern";
import { paintMaterial } from "./materialPainter";
import { paintPattern } from "./patternPainter";

interface SampleCanvasProps {
  colour: string;
  material?: MaterialDefinition;
  pattern?: PatternSettings;
}

const CANVAS_SIZE_PX = 132;
/** Area of fabric shown. Small enough for the weave to stay visible. */
const SAMPLE_SIZE_MM = 30;

/** A close-up of a surface, painted by the same code as the bag. */
export function SampleCanvas({ colour, material, pattern }: SampleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!context) {
      return;
    }
    const scale = CANVAS_SIZE_PX / SAMPLE_SIZE_MM;
    const bounds = { xMm: 0, yMm: 0, widthMm: SAMPLE_SIZE_MM, heightMm: SAMPLE_SIZE_MM };
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, SAMPLE_SIZE_MM, SAMPLE_SIZE_MM);
    context.globalAlpha = material?.opacity ?? 1;
    context.fillStyle = colour;
    context.fillRect(0, 0, SAMPLE_SIZE_MM, SAMPLE_SIZE_MM);
    context.globalAlpha = 1;
    if (pattern) {
      paintPattern(context, pattern, bounds);
    }
    if (material) {
      paintMaterial(context, material, bounds, colour);
    }
  }, [colour, material, pattern]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_SIZE_PX}
      height={CANVAS_SIZE_PX}
      className="size-full"
      aria-hidden="true"
    />
  );
}
