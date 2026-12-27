import { useCurrentLayout, usePredefinedLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { layoutName, useStrings } from "@/i18n";
import { buttonStyles } from "../common/buttonStyles";
import { PanelStage } from "../panel/PanelStage";
import { CurrentLayoutContents } from "./CurrentLayoutContents";

/** What a mode without templates currently holds. Freestyle can start from the chosen layout. */
export function ModePreview({ mode }: { mode: "custom" | "full-panel" }) {
  const strings = useStrings();
  const { panel, appearance } = useCurrentSceneModel();
  const { slots } = useCurrentLayout();
  const predefined = usePredefinedLayout();
  const startFromLayout = useDesignStore((state) => state.startFromLayout);
  const canCopyLayout = mode === "custom" && slots.length === 0 && predefined.template !== null;

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,36rem)_minmax(0,24rem)] lg:gap-12">
      <div className="rounded-[2rem] bg-stage p-4 sm:p-8">
        <PanelStage panel={panel} appearance={appearance}>
          <CurrentLayoutContents showEmptySlots />
        </PanelStage>
      </div>
      {canCopyLayout && predefined.template && (
        <button
          type="button"
          className={`${buttonStyles.secondary} justify-self-start`}
          onClick={() => startFromLayout(predefined.slots, predefined.content)}
        >
          {strings.arrangement.copyLayout(layoutName(predefined.template, strings))}
        </button>
      )}
    </div>
  );
}
