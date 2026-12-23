import type { Backdrop } from "@/domain/backdrop";
import type { SceneModel } from "@/domain/scene";
import { BackdropRenderer } from "@/rendering/BackdropRenderer";
import { DesignScene } from "@/rendering/DesignScene";
import type { ImagesByAssetId } from "@/rendering/LayoutRenderer";
import { pictureArea } from "@/rendering/pictureFrame";
import { fitViewport, type PixelSize } from "@/rendering/viewport";
import type { CurrentLayout } from "@/stores/currentLayout";
import { LayoutContents } from "../layout/LayoutContents";

interface DesignPictureProps {
  model: SceneModel;
  layout: CurrentLayout;
  images: ImagesByAssetId;
  backdrop: Backdrop;
  size: PixelSize;
}

const HEART_TILES_ACROSS = 8;

/** The finished picture, exactly as it is saved. The export page shows the same thing. */
export function DesignPicture({ model, layout, images, backdrop, size }: DesignPictureProps) {
  return (
    <>
      <BackdropRenderer backdrop={backdrop} size={size} tilePx={size.width / HEART_TILES_ACROSS} />
      <DesignScene
        hasGroundShadow
        model={model}
        viewport={fitViewport(pictureArea(model.bag), size)}
      >
        <LayoutContents layout={layout} panel={model.panel} images={images} />
      </DesignScene>
    </>
  );
}
