import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { ArtworkControls } from "@/components/merchandise/ArtworkControls";
import { CurrentLayoutContents } from "@/components/layout/CurrentLayoutContents";
import { PanelStage } from "@/components/panel/PanelStage";
import { useStrings } from "@/i18n";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { CanvasToolbar } from "./CanvasToolbar";

/** Shows one picture across the whole display window. */
export function ArtworkEditor({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  const { artwork } = layout;
  const { panel, appearance } = useCurrentSceneModel();
  const removeArtwork = useDesignStore((state) => state.removeArtwork);
  const labels = strings.artwork;
  return (
    <WorkArea
      stage={
        <CanvasToolbar
          clearLabel={labels.remove}
          canClear={artwork !== null}
          onClear={removeArtwork}
        >
          <div className="relative" role="img" aria-label={labels.canvas}>
            <PanelStage panel={panel} appearance={appearance}>
              <CurrentLayoutContents />
            </PanelStage>
            {!artwork && (
              <p className="absolute inset-0 grid place-items-center p-6 text-center text-muted">
                {labels.empty}
              </p>
            )}
          </div>
        </CanvasToolbar>
      }
    >
      <PageHeading title={strings.layout.modes["full-panel"]} intro={labels.intro} />
      <ArtworkControls layout={layout} />
      <StepLinks current="merchandise" />
    </WorkArea>
  );
}
