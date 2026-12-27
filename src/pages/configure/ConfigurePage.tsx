import { AppearanceControls } from "@/components/bag/AppearanceControls";
import { BagStage } from "@/components/bag/BagStage";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { HistoryButtons } from "@/components/editor/HistoryButtons";
import { nameFor, useStrings } from "@/i18n";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";

export function ConfigurePage() {
  const strings = useStrings();
  const model = useCurrentSceneModel();
  const resetAppearance = useDesignStore((state) => state.resetAppearance);

  return (
    <WorkArea
      stage={
        <BagStage
          model={model}
          label={`${strings.configure.preview}: ${nameFor(strings.names.bags, model.bag.id).name}`}
          className="h-[40dvh] lg:h-[calc(100dvh-8rem)]"
        >
          <HistoryButtons />
          <button type="button" className={buttonStyles.compactOverlay} onClick={resetAppearance}>
            {strings.configure.reset}
          </button>
        </BagStage>
      }
    >
      <PageHeading
        title={strings.configure.title}
        intro={nameFor(strings.names.bags, model.bag.id).name}
      />
      <AppearanceControls />
      <StepLinks current="configure" />
    </WorkArea>
  );
}
