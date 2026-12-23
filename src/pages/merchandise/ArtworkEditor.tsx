import { buttonStyles } from "@/components/common/buttonStyles";
import { ChoiceGroup } from "@/components/common/ChoiceGroup";
import { ControlSection } from "@/components/common/ControlSection";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { CurrentLayoutContents } from "@/components/layout/CurrentLayoutContents";
import { CropDialog } from "@/components/merchandise/CropDialog";
import { artworkCropShapes } from "@/components/merchandise/cropShapes";
import { ImageLibrary } from "@/components/merchandise/ImageLibrary";
import { ImageUploadNotes } from "@/components/merchandise/ImageUploader";
import { PanelStage } from "@/components/panel/PanelStage";
import { ARTWORK_FIT_MODES } from "@/domain/artwork";
import { strings } from "@/i18n";
import { useAssetStore } from "@/stores/assetStore";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { CanvasToolbar } from "./CanvasToolbar";

/** Shows one picture across the whole display window. */
export function ArtworkEditor({ layout }: { layout: CurrentLayout }) {
  const { artwork } = layout;
  const { panel, appearance } = useCurrentSceneModel();
  const { showArtwork, setArtworkFit, removeArtwork } = useDesignStore();
  const { isBusy, recropArtwork } = useAssetStore();
  const labels = strings.artwork;
  return (
    <>
      <WorkArea
        stage={
          <CanvasToolbar
            clearLabel={labels.remove}
            canClear={artwork !== null}
            onClear={removeArtwork}
          >
            <div className="relative" role="img" aria-label={labels.canvas}>
              <PanelStage panel={panel} appearance={appearance}>
                <CurrentLayoutContents />
              </PanelStage>
              {!artwork && (
                <p className="absolute inset-0 grid place-items-center p-6 text-center text-muted">
                  {labels.empty}
                </p>
              )}
            </div>
          </CanvasToolbar>
        }
      >
        <PageHeading title={strings.layout.modes["full-panel"]} intro={labels.intro} />
        <ControlSection title={strings.images.title}>
          <div className="space-y-4">
            <ImageLibrary isSingle selectedAssetId={artwork?.assetId} onChoose={showArtwork} />
            <ImageUploadNotes isSingle />
          </div>
        </ControlSection>
        {artwork && (
          <ControlSection title={labels.fitTitle}>
            <div className="space-y-4">
              <ChoiceGroup
                legend={labels.fitTitle}
                look="segments"
                choices={ARTWORK_FIT_MODES.map((mode) => ({
                  value: mode,
                  label: labels.fitModes[mode],
                }))}
                value={artwork.fitMode}
                onChange={setArtworkFit}
              />
              <p className="text-sm text-muted">{labels.fitHints[artwork.fitMode]}</p>
              <button
                type="button"
                className={buttonStyles.secondary}
                disabled={isBusy}
                onClick={() => void recropArtwork(artwork.assetId)}
              >
                {labels.recrop}
              </button>
            </div>
          </ControlSection>
        )}
        <StepLinks current="merchandise" />
      </WorkArea>
      <CropDialog shapesFor={(image) => artworkCropShapes(panel, image)} />
    </>
  );
}
