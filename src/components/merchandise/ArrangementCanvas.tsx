import { useStrings } from "@/i18n";
import { LayoutRenderer } from "@/rendering/LayoutRenderer";
import { useAssetImages } from "@/stores/assetStore";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { PanelStage } from "../panel/PanelStage";
import { useItemGestures } from "./useItemGestures";

/** A close view of the display window in which items are dragged into place. */
export function ArrangementCanvas({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  const { panel, appearance } = useCurrentSceneModel();
  const pickSlot = useEditorStore((state) => state.pickSlot);
  const images = useAssetImages();
  const { shownSlots, activeItem, drag, drop, handleKey } = useItemGestures(layout);
  return (
    <div
      role="application"
      aria-label={strings.arrangement.canvas}
      tabIndex={0}
      onKeyDown={handleKey}
    >
      <PanelStage panel={panel} appearance={appearance} isInteractive>
        <LayoutRenderer
          slots={shownSlots}
          content={layout.content}
          images={images}
          showEmptySlots
          activeSlotId={activeItem?.id}
          onSelectSlot={pickSlot}
          onDragSlot={drag}
          onDropSlot={drop}
        />
      </PanelStage>
    </div>
  );
}
