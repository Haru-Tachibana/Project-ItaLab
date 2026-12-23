import { AppearanceControls } from "@/components/bag/AppearanceControls";
import { BagPreview } from "@/components/bag/BagPreview";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { HistoryButtons } from "@/components/editor/HistoryButtons";
import { CurrentLayoutContents } from "@/components/layout/CurrentLayoutContents";
import { strings } from "@/i18n";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";

export function ConfigurePage() {
  const model = useCurrentSceneModel();
  const resetAppearance = useDesignStore((state) => state.resetAppearance);

  return (
    <div className="space-y-5">
      <PageHeading title={strings.configure.title} intro={model.bag.name} />
      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="sticky top-0 z-10 self-start bg-canvas py-2 lg:top-4">
          <BagPreview
            model={model}
            label={`${strings.configure.preview}: ${model.bag.name}`}
            className="h-[38vh] rounded-lg bg-sunken lg:h-[calc(100vh-20rem)] lg:min-h-96"
          >
            <CurrentLayoutContents showEmptySlots={false} />
          </BagPreview>
          <div className="mt-3 flex flex-wrap gap-2">
            <HistoryButtons />
            <button type="button" className={buttonStyles.secondary} onClick={resetAppearance}>
              {strings.configure.reset}
            </button>
          </div>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5">
          <AppearanceControls />
        </div>
      </div>
      <StepLinks current="configure" />
    </div>
  );
}
