import type { ArtworkFitMode } from "@/domain/artwork";
import type { Design, FullPanelArtwork } from "@/domain/design";
import { isPictureShown } from "@/domain/pictureUse";
import type { EditDesign } from "../designStore";

/** Edits the single picture that fills the whole display window. */
export interface ArtworkSlice {
  /** Adds pictures to the design and shows the first, in one undo step. */
  addArtworkPictures: (assetIds: readonly string[]) => void;
  showArtwork: (assetId: string) => void;
  /** Shows a new crop of the current picture. The old crop goes unless another layout needs it. */
  replaceArtworkCrop: (assetId: string) => void;
  setArtworkFit: (fitMode: ArtworkFitMode) => void;
  removeArtwork: () => void;
}

const NEW_ARTWORK: Omit<FullPanelArtwork, "assetId"> = { fitMode: "cover", rotationDegrees: 0 };

function withArtwork(design: Design, assetId: string): Design {
  const current = design.layout.fullPanel;
  if (current?.assetId === assetId) {
    return design;
  }
  const fullPanel = { ...(current ?? NEW_ARTWORK), assetId };
  return { ...design, layout: { ...design.layout, fullPanel } };
}

export function createArtworkSlice(edit: EditDesign): ArtworkSlice {
  return {
    addArtworkPictures: (assetIds) =>
      edit(`add-artwork-${assetIds.join()}`, (design) => {
        const [shown] = assetIds;
        const extended = { ...design, assetIds: [...design.assetIds, ...assetIds] };
        return shown === undefined ? design : withArtwork(extended, shown);
      }),
    showArtwork: (assetId) =>
      edit(`show-artwork-${assetId}`, (design) => withArtwork(design, assetId)),
    replaceArtworkCrop: (assetId) =>
      edit(`replace-artwork-${assetId}`, (design) => {
        const previousId = design.layout.fullPanel?.assetId;
        const shown = withArtwork(design, assetId);
        const isPreviousNeeded =
          previousId === undefined || isPictureShown(shown.layout, previousId);
        const kept = design.assetIds.filter((id) => isPreviousNeeded || id !== previousId);
        return { ...shown, assetIds: [...kept, assetId] };
      }),
    setArtworkFit: (fitMode) =>
      edit(`artwork-fit-${fitMode}`, (design) => {
        const { fullPanel } = design.layout;
        return !fullPanel || fullPanel.fitMode === fitMode
          ? design
          : { ...design, layout: { ...design.layout, fullPanel: { ...fullPanel, fitMode } } };
      }),
    removeArtwork: () =>
      edit("remove-artwork", (design) =>
        design.layout.fullPanel
          ? { ...design, layout: { ...design.layout, fullPanel: null } }
          : design,
      ),
  };
}
