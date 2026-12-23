import type Konva from "konva";
import { Shape } from "react-konva";
import type { BagDefinition } from "@/domain/bag";

const SHADOW_DEPTH_MM = 13;
const SHADOW_OPACITY = 0.26;

/** A soft contact shadow, so that the bag stands on a surface instead of floating. */
export function GroundShadow({ bag }: { bag: BagDefinition }) {
  const { widthMm, heightMm } = bag.outerSize;
  const paint = (konvaContext: Konva.Context) => {
    const context = konvaContext._context;
    const radius = widthMm * 0.56;
    context.save();
    context.translate(widthMm / 2, heightMm);
    context.scale(1, SHADOW_DEPTH_MM / radius);
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius);
    gradient.addColorStop(0, `rgba(40, 30, 28, ${SHADOW_OPACITY})`);
    gradient.addColorStop(0.7, `rgba(40, 30, 28, ${SHADOW_OPACITY * 0.5})`);
    gradient.addColorStop(1, "rgba(40, 30, 28, 0)");
    context.fillStyle = gradient;
    context.fillRect(-radius, -radius, radius * 2, radius * 2);
    context.restore();
  };
  return <Shape sceneFunc={paint} listening={false} />;
}
