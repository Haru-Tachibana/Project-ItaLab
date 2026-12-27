import { useCurrentLayout, usePredefinedLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { layoutName, useStrings } from "@/i18n";
import { buttonStyles } from "../common/buttonStyles";
import { PanelStage } from "../panel/PanelStage";
import { CurrentLayoutContents } from "./CurrentLayoutContents";

/** What a mode without templates currently holds, and what to do with it next. */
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
      <div className="space-y-5">
        <p>{strings.layout.modeIntros[mode]}</p>
        {canCopyLayout && predefined.template && (
          <div className="space-y-3">
            <p className="text-sm text-muted">
              {strings.arrangement.copyLayoutHint(layoutName(predefined.template, strings))}
            </p>
            <button
              type="button"
              className={buttonStyles.secondary}
              onClick={() => startFromLayout(predefined.slots, predefined.content)}
            >
              {strings.arrangement.copyLayout}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
