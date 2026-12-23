import type Konva from "konva";
import { useEffect, useMemo, useRef } from "react";
import { Layer, Stage } from "react-konva";
import type { Design } from "@/domain/design";
import { bagDrawingBounds } from "@/domain/scene";
import { DesignScene } from "@/rendering/DesignScene";
import { LayoutRenderer, type ImagesByAssetId } from "@/rendering/LayoutRenderer";
import { fitViewport } from "@/rendering/viewport";
import { layoutOf } from "@/stores/currentLayout";
import { useDesignThumbnail } from "@/stores/designThumbnail";
import { buildSceneModel } from "@/stores/sceneModel";

/** Large enough for the details page on a high-density screen. */
const THUMBNAIL_SIZE_PX = 960;
const THUMBNAIL_PADDING_PX = 16;

/** A picture of a stored design. It is drawn once per version and then reused. */
export function DesignThumbnail({ design, className }: { design: Design; className: string }) {
  const { thumbnail, storeThumbnail } = useDesignThumbnail(design);
  return (
    <div className={`relative ${className}`} role="img" aria-label={design.name}>
      {thumbnail.status === "ready" && (
        <img src={thumbnail.url} alt="" className="size-full object-contain" />
      )}
      {thumbnail.status === "stale" && (
        <ThumbnailPainter
          design={design}
          images={Object.fromEntries(
            Object.entries(thumbnail.pictures).map(([id, picture]) => [id, picture.image]),
          )}
          onPainted={storeThumbnail}
        />
      )}
    </div>
  );
}

interface ThumbnailPainterProps {
  design: Design;
  images: ImagesByAssetId;
  onPainted: (image: Blob) => void;
}

/** Draws the design out of sight and hands over the finished picture. */
function ThumbnailPainter({ design, images, onPainted }: ThumbnailPainterProps) {
  const stageRef = useRef<Konva.Stage>(null);
  const model = useMemo(() => buildSceneModel(design.bagId, design.appearance), [design]);
  const { slots, content } = useMemo(() => layoutOf(design), [design]);
  const size = { width: THUMBNAIL_SIZE_PX, height: THUMBNAIL_SIZE_PX };

  const onPaintedRef = useRef(onPainted);
  useEffect(() => {
    onPaintedRef.current = onPainted;
  });
  useEffect(() => {
    let isCurrent = true;
    const capture = async () => {
      const image = await stageRef.current?.toBlob({ mimeType: "image/webp" });
      if (isCurrent && image instanceof Blob) {
        onPaintedRef.current(image);
      }
    };
    capture().catch((error: unknown) => console.error("Could not draw a thumbnail", error));
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <div className="invisible absolute size-0 overflow-hidden" aria-hidden="true">
      <Stage ref={stageRef} {...size} listening={false}>
        <Layer>
          <DesignScene
            hasGroundShadow
            model={model}
            viewport={fitViewport(bagDrawingBounds(model.bag), size, THUMBNAIL_PADDING_PX)}
          >
            <LayoutRenderer
              slots={slots}
              content={content}
              images={images}
              showEmptySlots={false}
            />
          </DesignScene>
        </Layer>
      </Stage>
    </div>
  );
}
