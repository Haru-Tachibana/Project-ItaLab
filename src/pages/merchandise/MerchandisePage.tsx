import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ControlSection } from "@/components/common/ControlSection";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { HistoryButtons } from "@/components/editor/HistoryButtons";
import { CropDialog } from "@/components/merchandise/CropDialog";
import { ImageAssignment } from "@/components/merchandise/ImageAssignment";
import { ImageUploadNotes } from "@/components/merchandise/ImageUploader";
import { MerchandiseCanvas } from "@/components/merchandise/MerchandiseCanvas";
import { SlotEditor } from "@/components/merchandise/SlotEditor";
import { strings } from "@/i18n";
import { useCurrentLayout, type CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";

export function MerchandisePage() {
  const layout = useCurrentLayout();
  if (!layout.template) {
    return (
      <div className="space-y-6">
        <PageHeading title={strings.merchandise.title} intro={strings.merchandise.needsLayout} />
        <Link to="/design/layout" className={buttonStyles.primary}>
          {strings.merchandise.chooseLayout}
        </Link>
      </div>
    );
  }

  return (
    <>
      <WorkArea stage={<PanelWorkspace layout={layout} />}>
        <PageHeading title={strings.merchandise.title} intro={layout.template.name} />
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
      <CropDialog slots={layout.slots} />
    </>
  );
}

function PanelWorkspace({ layout }: { layout: CurrentLayout }) {
  const clearAllSlots = useDesignStore((state) => state.clearAllSlots);
  const filledCount = Object.keys(layout.content).length;
  return (
    <div className="rounded-[2rem] bg-stage px-3 pt-3 pb-4 sm:px-8 sm:pb-8">
      <div className="mb-2 flex items-center justify-between">
        <HistoryButtons />
        <p className="text-sm text-muted tabular-nums" aria-live="polite">
          {strings.merchandise.progress(filledCount, layout.slots.length)}
        </p>
        <button
          type="button"
          className={buttonStyles.overlay}
          disabled={filledCount === 0}
          onClick={clearAllSlots}
        >
          {strings.merchandise.clearAll}
        </button>
      </div>
      <MerchandiseCanvas layout={layout} />
    </div>
  );
}
