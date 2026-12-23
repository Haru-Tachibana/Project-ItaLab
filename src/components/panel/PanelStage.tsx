import type { ReactNode } from "react";
import { Group, Layer, Stage } from "react-konva";
import type { BagAppearance } from "@/domain/design";
import type { DisplayPanelDefinition } from "@/domain/panel";
import { PanelRenderer } from "@/rendering/PanelRenderer";
import { fitViewport } from "@/rendering/viewport";
import { useElementSize } from "../common/useElementSize";

interface PanelStageProps {
  panel: DisplayPanelDefinition;
  appearance: BagAppearance;
  isInteractive?: boolean;
  /** Panel contents in panel millimetres. */
  children: ReactNode;
}

/** The display window on its own, filling the width it is given. */
export function PanelStage({
  panel,
  appearance,
  isInteractive = false,
  children,
}: PanelStageProps) {
  const [containerRef, size] = useElementSize<HTMLDivElement>();
  const { widthMm, heightMm } = panel.size;
  const viewport = size && fitViewport({ xMm: 0, yMm: 0, widthMm, heightMm }, size);
  return (
    <div className="relative w-full" style={{ aspectRatio: `${widthMm} / ${heightMm}` }}>
      <div ref={containerRef} className="absolute inset-0 overflow-hidden">
        {viewport && (
          <Stage width={size.width} height={size.height} listening={isInteractive}>
            <Layer>
              <Group
                x={viewport.offsetX}
                y={viewport.offsetY}
                scaleX={viewport.pixelsPerMm}
                scaleY={viewport.pixelsPerMm}
              >
                <PanelRenderer panel={panel} appearance={appearance} showFilm={false}>
                  {children}
                </PanelRenderer>
              </Group>
            </Layer>
          </Stage>
        )}
      </div>
    </div>
  );
}
