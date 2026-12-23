import { Layer, Stage } from "react-konva";
import { bagDrawingBounds, type SceneModel } from "@/domain/scene";
import { DesignScene } from "@/rendering/DesignScene";
import { fitViewport } from "@/rendering/viewport";
import { useElementSize } from "../common/useElementSize";

interface BagPreviewProps {
  model: SceneModel;
  label: string;
  className?: string;
}

const PREVIEW_PADDING_PX = 8;

/** A static picture of a bag that fills its container. */
export function BagPreview({ model, label, className = "" }: BagPreviewProps) {
  const [containerRef, size] = useElementSize<HTMLDivElement>();
  return (
    <div className={`relative ${className}`} role="img" aria-label={label}>
      <div ref={containerRef} className="absolute inset-0 overflow-hidden">
        {size && (
          <Stage width={size.width} height={size.height} listening={false}>
            <Layer>
              <DesignScene
                model={model}
                viewport={fitViewport(bagDrawingBounds(model.bag), size, PREVIEW_PADDING_PX)}
              />
            </Layer>
          </Stage>
        )}
      </div>
    </div>
  );
}
