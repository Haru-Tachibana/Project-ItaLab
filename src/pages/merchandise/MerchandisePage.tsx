import type { ReactNode } from "react";
import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { HistoryButtons } from "@/components/editor/HistoryButtons";
import { CropDialog } from "@/components/merchandise/CropDialog";
import { ImageAssignment } from "@/components/merchandise/ImageAssignment";
import { ImageUploader } from "@/components/merchandise/ImageUploader";
import { MerchandiseCanvas } from "@/components/merchandise/MerchandiseCanvas";
import { SlotEditor } from "@/components/merchandise/SlotEditor";
import { strings } from "@/i18n";
import { useCurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";

export function MerchandisePage() {
  const layout = useCurrentLayout();
  const clearAllSlots = useDesignStore((state) => state.clearAllSlots);
  const filledCount = Object.keys(layout.content).length;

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
    <div className="space-y-5">
      <PageHeading title={strings.merchandise.title} intro={layout.template.name} />
      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="z-10 self-start bg-canvas py-2 lg:sticky lg:top-4">
          <MerchandiseCanvas layout={layout} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <HistoryButtons />
            <button
              type="button"
              className={buttonStyles.secondary}
              disabled={filledCount === 0}
              onClick={clearAllSlots}
            >
              {strings.merchandise.clearAll}
            </button>
            <p className="ml-auto text-sm text-muted tabular-nums" aria-live="polite">
              {strings.merchandise.progress(filledCount, layout.slots.length)}
            </p>
          </div>
        </div>
        <div className="divide-y divide-line rounded-lg border border-line bg-surface p-5">
          <EditorSection title={strings.images.title}>
            <div className="space-y-5">
              <ImageUploader />
              <ImageAssignment layout={layout} />
            </div>
          </EditorSection>
          <EditorSection title={strings.slot.title}>
            <SlotEditor layout={layout} />
          </EditorSection>
        </div>
      </div>
      <StepLinks current="merchandise" />
      <CropDialog slots={layout.slots} />
    </div>
  );
}

function EditorSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-5 first:pt-0 last:pb-0">
      <h2 className="mb-3 font-medium">{title}</h2>
      {children}
    </section>
  );
}
