import { useStrings } from "@/i18n";
import type { CurrentLayout } from "@/stores/currentLayout";
import { ControlSection } from "../common/ControlSection";
import { CropDialog } from "./CropDialog";
import { itemCropShapes } from "./cropShapes";
import { ImageAssignment } from "./ImageAssignment";
import { ImageUploadNotes } from "./ImageUploader";
import { SlotEditor } from "./SlotEditor";

/** Everything for filling the positions of a ready-made layout. */
export function PredefinedControls({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  return (
    <>
      <ControlSection title={strings.images.title}>
        <div className="space-y-4">
          <ImageAssignment layout={layout} />
          <ImageUploadNotes />
        </div>
      </ControlSection>
      <ControlSection title={strings.slot.title}>
        <SlotEditor layout={layout} />
      </ControlSection>
      <CropDialog shapesFor={() => itemCropShapes(layout.slots, strings)} />
    </>
  );
}
