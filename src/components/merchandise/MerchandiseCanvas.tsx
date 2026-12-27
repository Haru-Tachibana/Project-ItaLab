import { useStrings } from "@/i18n";
import { LayoutRenderer } from "@/rendering/LayoutRenderer";
import { useAssetImages } from "@/stores/assetStore";
import { useActiveSlot, type CurrentLayout } from "@/stores/currentLayout";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { PanelStage } from "../panel/PanelStage";

/** A close view of the display window in which slots can be picked. */
export function MerchandiseCanvas({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  const { panel, appearance } = useCurrentSceneModel();
  const activeSlot = useActiveSlot(layout);
  const pickSlot = useEditorStore((state) => state.pickSlot);
  const images = useAssetImages();
  return (
    <div role="group" aria-label={strings.merchandise.canvas}>
      <PanelStage panel={panel} appearance={appearance} isInteractive>
        <LayoutRenderer
          slots={layout.slots}
          content={layout.content}
          images={images}
          showEmptySlots
          activeSlotId={activeSlot?.id}
          onSelectSlot={pickSlot}
        />
      </PanelStage>
    </div>
  );
}
