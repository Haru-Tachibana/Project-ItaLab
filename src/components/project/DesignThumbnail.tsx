import { useMemo } from "react";
import type { Design } from "@/domain/design";
import { bagDrawingBounds } from "@/domain/scene";
import { designName, useStrings } from "@/i18n";
import { DesignScene } from "@/rendering/DesignScene";
import type { ImagesByAssetId } from "@/rendering/LayoutRenderer";
import { fitViewport } from "@/rendering/viewport";
import { layoutOf } from "@/stores/currentLayout";
import { useDesignThumbnail } from "@/stores/designThumbnail";
import { buildSceneModel } from "@/stores/sceneModel";
import { HiddenPainter } from "../export/HiddenPainter";
import { LayoutContents } from "../layout/LayoutContents";

/** Large enough for the details page on a high-density screen. */
const THUMBNAIL_SIZE_PX = 960;
const THUMBNAIL_PADDING_PX = 16;

/** A picture of a stored design. It is drawn once per version and then reused. */
export function DesignThumbnail({ design, className }: { design: Design; className: string }) {
  const strings = useStrings();
  const { thumbnail, storeThumbnail } = useDesignThumbnail(design);
  return (
    <div className={`relative ${className}`} role="img" aria-label={designName(design, strings)}>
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

function ThumbnailPainter({ design, images, onPainted }: ThumbnailPainterProps) {
  const model = useMemo(() => buildSceneModel(design.bagId, design.appearance), [design]);
  const layout = useMemo(() => layoutOf(design), [design]);
  const size = { width: THUMBNAIL_SIZE_PX, height: THUMBNAIL_SIZE_PX };
  return (
    <HiddenPainter size={size} mimeType="image/webp" onPainted={onPainted}>
      <DesignScene
        hasGroundShadow
        model={model}
        viewport={fitViewport(bagDrawingBounds(model.bag), size, THUMBNAIL_PADDING_PX)}
      >
        <LayoutContents layout={layout} panel={model.panel} images={images} />
      </DesignScene>
    </HiddenPainter>
  );
}
