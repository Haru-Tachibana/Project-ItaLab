import { useState } from "react";
import { Layer, Stage } from "react-konva";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ControlSection } from "@/components/common/ControlSection";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { useElementSize } from "@/components/common/useElementSize";
import { WorkArea } from "@/components/common/WorkArea";
import { BackdropChoice } from "@/components/export/BackdropChoice";
import { DesignPicture } from "@/components/export/DesignPicture";
import { PictureExport } from "@/components/export/PictureExport";
import { BackupNotice } from "@/components/project/BackupNotice";
import { backdropRegistry, PLAIN_BACKDROP_ID } from "@/config/backdrops";
import { PICTURE_FORMATS, type PictureFormat } from "@/config/pictureExport";
import type { Backdrop } from "@/domain/backdrop";
import { useStrings } from "@/i18n";
import { pictureArea } from "@/rendering/pictureFrame";
import { useAssetImages } from "@/stores/assetStore";
import { useBackupStore } from "@/stores/backupStore";
import { useCurrentLayout } from "@/stores/currentLayout";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";

export function ExportPage() {
  const strings = useStrings();
  const name = useDesignStore((state) => selectDesign(state).name);
  const pickedBackdropId = useEditorStore((state) => state.backdropId);
  const pickBackdrop = useEditorStore((state) => state.pickBackdrop);
  const [format, setFormat] = useState<PictureFormat>("png");

  const { canBeTransparent } = PICTURE_FORMATS[format];
  const backdrops = backdropRegistry.all.filter(
    ({ colour }) => colour !== null || canBeTransparent,
  );
  const backdrop =
    backdrops.find(({ id }) => id === pickedBackdropId) ?? backdropRegistry.get(PLAIN_BACKDROP_ID);

  return (
    <WorkArea stage={<PicturePreview backdrop={backdrop} />}>
      <PageHeading title={strings.exporting.title} intro={name || undefined} />
      <ControlSection title={strings.preview.backdrop}>
        <BackdropChoice backdrops={backdrops} value={backdrop.id} onChange={pickBackdrop} />
      </ControlSection>
      <ControlSection title={strings.exporting.picture}>
        <PictureExport backdrop={backdrop} format={format} onFormatChange={setFormat} />
      </ControlSection>
      <ControlSection title={strings.backup.title}>
        <BackupExport />
      </ControlSection>
      <StepLinks current="export" />
    </WorkArea>
  );
}

/** Shows the picture with the same edges and background as the saved file. */
function PicturePreview({ backdrop }: { backdrop: Backdrop }) {
  const strings = useStrings();
  const [containerRef, size] = useElementSize<HTMLDivElement>();
  const model = useCurrentSceneModel();
  const layout = useCurrentLayout();
  const images = useAssetImages();
  const { widthMm, heightMm } = pictureArea(model.bag);
  return (
    <div
      role="img"
      aria-label={strings.exporting.preview}
      className="flex justify-center [--room:46dvh] lg:[--room:calc(100dvh-8rem)]"
    >
      <div
        className="checkerboard relative overflow-hidden rounded-3xl ring-1 ring-line"
        style={{
          aspectRatio: `${widthMm} / ${heightMm}`,
          // As large as the room above and the width of the page allow, always in the file's shape.
          width: `min(100%, var(--room) * ${widthMm / heightMm})`,
        }}
      >
        <div ref={containerRef} className="absolute inset-0">
          {size && (
            <Stage {...size} listening={false}>
              <Layer>
                <DesignPicture
                  model={model}
                  layout={layout}
                  images={images}
                  backdrop={backdrop}
                  size={size}
                />
              </Layer>
            </Stage>
          )}
        </div>
      </div>
    </div>
  );
}

function BackupExport() {
  const strings = useStrings();
  const design = useDesignStore(selectDesign);
  const { isBusy, save } = useBackupStore();
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">{strings.backup.intro}</p>
      <button
        type="button"
        className={buttonStyles.secondary}
        disabled={isBusy}
        onClick={() => void save(design)}
      >
        {isBusy ? strings.backup.working : strings.backup.save}
      </button>
      <BackupNotice />
    </div>
  );
}
