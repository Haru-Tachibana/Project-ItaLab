import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ControlSection } from "@/components/common/ControlSection";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { useZoomableStage } from "@/components/editor/useZoomableStage";
import { ZoomableStage } from "@/components/editor/ZoomableStage";
import { BackdropChoice } from "@/components/export/BackdropChoice";
import { CurrentLayoutContents } from "@/components/layout/CurrentLayoutContents";
import { backdropRegistry, DEFAULT_BACKDROP_ID, TRANSPARENT_BACKDROP_ID } from "@/config/backdrops";
import type { Backdrop } from "@/domain/backdrop";
import { designName, useStrings } from "@/i18n";
import { BackdropRenderer } from "@/rendering/BackdropRenderer";
import { DesignScene } from "@/rendering/DesignScene";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";

/** Transparency matters only in a saved file, so it is not offered here. */
const VISIBLE_BACKDROPS = backdropRegistry.all.filter(({ id }) => id !== TRANSPARENT_BACKDROP_ID);
const HEART_TILE_PX = 64;

export function PreviewPage() {
  const strings = useStrings();
  const design = useDesignStore(selectDesign);
  const name = designName(design, strings);
  const backdropId = useEditorStore((state) => state.backdropId);
  const pickBackdrop = useEditorStore((state) => state.pickBackdrop);
  const backdrop =
    VISIBLE_BACKDROPS.find(({ id }) => id === backdropId) ??
    backdropRegistry.get(DEFAULT_BACKDROP_ID);

  return (
    <WorkArea stage={<PreviewStage backdrop={backdrop} />}>
      <PageHeading title={strings.preview.title} intro={name} />
      <ControlSection title={strings.preview.backdrop}>
        <BackdropChoice backdrops={VISIBLE_BACKDROPS} value={backdrop.id} onChange={pickBackdrop} />
      </ControlSection>
      <Link to="/design/editor" className={buttonStyles.secondary}>
        {strings.preview.edit}
      </Link>
      <StepLinks current="preview" />
    </WorkArea>
  );
}

/** The finished bag without any editing marks. */
function PreviewStage({ backdrop }: { backdrop: Backdrop }) {
  const strings = useStrings();
  const model = useCurrentSceneModel();
  const stage = useZoomableStage(model);
  const { viewport, box } = stage.view;
  return (
    <ZoomableStage
      stage={stage}
      label={strings.preview.canvas}
      className="h-[56dvh] ring-1 ring-line lg:h-[calc(100dvh-8rem)]"
    >
      {viewport && box && (
        <>
          <BackdropRenderer backdrop={backdrop} size={box} tilePx={HEART_TILE_PX} />
          <DesignScene hasGroundShadow model={model} viewport={viewport}>
            <CurrentLayoutContents />
          </DesignScene>
        </>
      )}
    </ZoomableStage>
  );
}
