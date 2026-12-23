import { ControlSection } from "@/components/common/ControlSection";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { AddItems } from "@/components/merchandise/AddItems";
import { ArrangementCanvas } from "@/components/merchandise/ArrangementCanvas";
import { CropDialog } from "@/components/merchandise/CropDialog";
import { itemCropShapes } from "@/components/merchandise/cropShapes";
import { ImageAssignment } from "@/components/merchandise/ImageAssignment";
import { ImageUploadNotes } from "@/components/merchandise/ImageUploader";
import { ItemEditor } from "@/components/merchandise/ItemEditor";
import { strings } from "@/i18n";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { CanvasToolbar } from "./CanvasToolbar";

/** Builds an arrangement item by item. Pictures come in once there is an item to hold them. */
export function ArrangementEditor({ layout }: { layout: CurrentLayout }) {
  const removeAllItems = useDesignStore((state) => state.removeAllItems);
  const { slots, content } = layout;
  const hasItems = slots.length > 0;
  const status = hasItems
    ? strings.merchandise.progress(Object.keys(content).length, slots.length)
    : strings.arrangement.empty;
  return (
    <>
      <WorkArea
        stage={
          <CanvasToolbar
            status={status}
            clearLabel={strings.merchandise.clearAll}
            canClear={hasItems}
            onClear={removeAllItems}
          >
            <ArrangementCanvas layout={layout} />
          </CanvasToolbar>
        }
      >
        <PageHeading title={strings.layout.modes.custom} intro={strings.arrangement.intro} />
        <ControlSection title={strings.arrangement.addTitle}>
          <AddItems />
        </ControlSection>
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
        <StepLinks current="merchandise" />
      </WorkArea>
      <CropDialog shapesFor={() => itemCropShapes(slots)} />
    </>
  );
}
