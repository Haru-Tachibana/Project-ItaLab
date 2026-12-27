import { newSlotContent, nextEmptySlotId } from "@/domain/assignment";
import { useStrings } from "@/i18n";
import { useActiveSlot, type CurrentLayout } from "@/stores/currentLayout";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { ASSIGNMENT_MODES, useEditorStore } from "@/stores/editorStore";
import { buttonStyles } from "../common/buttonStyles";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { ImageLibrary } from "./ImageLibrary";

/** Chooses how pictures are placed, and places them. */
export function ImageAssignment({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  const { slots, content } = layout;
  const activeSlot = useActiveSlot(layout);
  const assignAsset = useDesignStore((state) => state.assignAsset);
  const fillAllSlots = useDesignStore((state) => state.fillAllSlots);
  const { assignmentMode, mixedAssetIds, setAssignmentMode, pickSlot, toggleMixedAsset } =
    useEditorStore();
  const designAssetIds = useDesignStore((state) => selectDesign(state).assetIds);
  // A picture may have been removed from the design after it was chosen.
  const chosenAssetIds = mixedAssetIds.filter((assetId) => designAssetIds.includes(assetId));
  const slotIds = slots.map((slot) => slot.id);

  const placeInActiveSlot = (assetId: string) => {
    if (!activeSlot) {
      return;
    }
    const wasEmpty = content[activeSlot.id] === undefined;
    assignAsset(activeSlot.id, assetId);
    // Moving on after filling a gap lets the user place a series of pictures quickly.
    const following = nextEmptySlotId(
      slotIds,
      { ...content, [activeSlot.id]: newSlotContent(assetId) },
      activeSlot.id,
    );
    pickSlot(wasEmpty && following ? following : activeSlot.id);
  };

  const choose = (assetId: string) => {
    switch (assignmentMode) {
      case "individual":
        placeInActiveSlot(assetId);
        break;
      case "repeat":
        fillAllSlots(slotIds, [assetId]);
        break;
      case "mixed":
        toggleMixedAsset(assetId);
        break;
    }
  };

  // How to place pictures is of no interest before there are any.
  if (designAssetIds.length === 0) {
    return <ImageLibrary onChoose={choose} />;
  }

  const hint = strings.assignment.hints[assignmentMode];
  return (
    <div className="space-y-4">
      <ChoiceGroup
        legend={strings.assignment.legend}
        look="segments"
        choices={ASSIGNMENT_MODES.map((mode) => ({
          value: mode,
          label: strings.assignment.modes[mode],
        }))}
        value={assignmentMode}
        onChange={setAssignmentMode}
      />
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <ImageLibrary
        orderedAssetIds={assignmentMode === "mixed" ? chosenAssetIds : undefined}
        onChoose={choose}
      />
      {assignmentMode === "mixed" && (
        <button
          type="button"
          className={`${buttonStyles.primary} w-full`}
          disabled={chosenAssetIds.length === 0}
          onClick={() => fillAllSlots(slotIds, chosenAssetIds)}
        >
          {strings.assignment.fill}
        </button>
      )}
    </div>
  );
}
