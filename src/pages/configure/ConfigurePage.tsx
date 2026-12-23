import { Link } from "react-router";
import { AppearanceControls } from "@/components/bag/AppearanceControls";
import { BagPreview } from "@/components/bag/BagPreview";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PageHeading } from "@/components/common/PageHeading";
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
          />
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
      <nav className="flex justify-between border-t border-line pt-5">
        <Link to="/design" className={buttonStyles.secondary}>
          {strings.common.previous}
        </Link>
        <Link to="/design/layout" className={buttonStyles.primary}>
          {strings.common.next}
        </Link>
      </nav>
    </div>
  );
}

function HistoryButtons() {
  const canUndo = useDesignStore((state) => state.history.past.length > 0);
  const canRedo = useDesignStore((state) => state.history.future.length > 0);
  const undo = useDesignStore((state) => state.undo);
  const redo = useDesignStore((state) => state.redo);
  return (
    <>
      <button type="button" className={buttonStyles.secondary} disabled={!canUndo} onClick={undo}>
        {strings.common.undo}
      </button>
      <button type="button" className={buttonStyles.secondary} disabled={!canRedo} onClick={redo}>
        {strings.common.redo}
      </button>
    </>
  );
}
