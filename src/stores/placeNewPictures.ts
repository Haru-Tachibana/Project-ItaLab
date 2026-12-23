import { fillSlots } from "@/domain/assignment";
import { getCurrentLayout } from "./currentLayout";
import { useDesignStore } from "./designStore";
import { useEditorStore } from "./editorStore";

/**
 * Adds freshly cropped pictures to the design and shows them straight away.
 * With "repeat", the newest picture replaces every slot. Otherwise the pictures take turns in the
 * empty slots, so nothing the user already placed is overwritten.
 */
export function placeNewPictures(assetIds: readonly string[]): void {
  const { slots, content } = getCurrentLayout();
  const slotIds = slots.map((slot) => slot.id);
  const isRepeating = useEditorStore.getState().assignmentMode === "repeat";
  const placement = isRepeating
    ? fillSlots(slotIds, assetIds.slice(-1))
    : fillSlots(
        slotIds.filter((slotId) => content[slotId] === undefined),
        assetIds,
      );
  useDesignStore.getState().addPictures(assetIds, placement);
}
