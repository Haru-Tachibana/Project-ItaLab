import { ARTWORK_FIT_MODES } from "@/domain/artwork";
import { useStrings } from "@/i18n";
import { useAssetStore } from "@/stores/assetStore";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { buttonStyles } from "../common/buttonStyles";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { ControlSection } from "../common/ControlSection";
import { CropDialog } from "./CropDialog";
import { artworkCropShapes } from "./cropShapes";
import { ImageLibrary } from "./ImageLibrary";
import { ImageUploadNotes } from "./ImageUploader";

/** Everything for the single picture that fills the display window. */
export function ArtworkControls({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  const { artwork } = layout;
  const { panel } = useCurrentSceneModel();
  const showArtwork = useDesignStore((state) => state.showArtwork);
  const setArtworkFit = useDesignStore((state) => state.setArtworkFit);
  const { isBusy, recropArtwork } = useAssetStore();
  const labels = strings.artwork;
  return (
    <>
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
      <CropDialog shapesFor={(image) => artworkCropShapes(panel, image, strings)} />
    </>
  );
}
