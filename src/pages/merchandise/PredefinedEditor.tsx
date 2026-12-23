import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ControlSection } from "@/components/common/ControlSection";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { CropDialog } from "@/components/merchandise/CropDialog";
import { itemCropShapes } from "@/components/merchandise/cropShapes";
import { ImageAssignment } from "@/components/merchandise/ImageAssignment";
import { ImageUploadNotes } from "@/components/merchandise/ImageUploader";
import { MerchandiseCanvas } from "@/components/merchandise/MerchandiseCanvas";
import { SlotEditor } from "@/components/merchandise/SlotEditor";
import { strings } from "@/i18n";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { CanvasToolbar } from "./CanvasToolbar";

/** Fills the fixed positions of a ready-made layout. */
export function PredefinedEditor({ layout }: { layout: CurrentLayout }) {
  const clearAllSlots = useDesignStore((state) => state.clearAllSlots);
  const { template, slots, content } = layout;
  if (!template) {
    return (
      <div className="space-y-6">
        <PageHeading title={strings.merchandise.title} intro={strings.merchandise.needsLayout} />
        <Link to="/design/layout" className={buttonStyles.primary}>
          {strings.merchandise.chooseLayout}
        </Link>
      </div>
    );
  }

  const filledCount = Object.keys(content).length;
  return (
    <>
      <WorkArea
        stage={
          <CanvasToolbar
            status={strings.merchandise.progress(filledCount, slots.length)}
            clearLabel={strings.merchandise.clearAll}
            canClear={filledCount > 0}
            onClear={clearAllSlots}
          >
            <MerchandiseCanvas layout={layout} />
          </CanvasToolbar>
        }
      >
        <PageHeading title={strings.merchandise.title} intro={template.name} />
        <ControlSection title={strings.images.title}>
          <div className="space-y-4">
            <ImageAssignment layout={layout} />
            <ImageUploadNotes />
          </div>
        </ControlSection>
        <ControlSection title={strings.slot.title}>
          <SlotEditor layout={layout} />
        </ControlSection>
        <StepLinks current="merchandise" />
      </WorkArea>
      <CropDialog shapesFor={() => itemCropShapes(slots)} />
    </>
  );
}
