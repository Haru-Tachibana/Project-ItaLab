import { useStrings } from "@/i18n";
import type { CurrentLayout } from "@/stores/currentLayout";
import { ControlSection } from "../common/ControlSection";
import { AddItems } from "./AddItems";
import { CropDialog } from "./CropDialog";
import { itemCropShapes } from "./cropShapes";
import { ImageAssignment } from "./ImageAssignment";
import { ImageUploadNotes } from "./ImageUploader";
import { ItemEditor } from "./ItemEditor";

interface ArrangementControlsProps {
  layout: CurrentLayout;
  /** Puts the current item first, where adding items is not the main task. */
  isItemFirst?: boolean;
}

/** Everything for a free arrangement. Pictures come in once there is an item to hold them. */
export function ArrangementControls({ layout, isItemFirst = false }: ArrangementControlsProps) {
  const strings = useStrings();
  const hasItems = layout.slots.length > 0;
  const addItems = (
    <ControlSection title={strings.arrangement.addTitle}>
      <AddItems />
    </ControlSection>
  );
  return (
    <>
      {!isItemFirst && addItems}
      {hasItems && (
        <>
          <ControlSection title={strings.arrangement.itemTitle}>
            <ItemEditor layout={layout} />
          </ControlSection>
          <ControlSection title={strings.images.title}>
            <div className="space-y-4">
              <ImageAssignment layout={layout} />
              <ImageUploadNotes />
            </div>
          </ControlSection>
        </>
      )}
      {isItemFirst && addItems}
      <CropDialog shapesFor={() => itemCropShapes(layout.slots, strings)} />
    </>
  );
}
