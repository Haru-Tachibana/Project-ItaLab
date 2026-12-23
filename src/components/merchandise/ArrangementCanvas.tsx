import { useCallback, useMemo, useState, type KeyboardEvent } from "react";
import { keepInside } from "@/domain/customArrangement";
import type { PointMm } from "@/domain/geometry";
import type { MerchandiseSlot } from "@/domain/layout";
import { usableArea } from "@/domain/panel";
import { strings } from "@/i18n";
import { LayoutRenderer } from "@/rendering/LayoutRenderer";
import { useAssetImages } from "@/stores/assetStore";
import { useActiveSlot, type CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { ARROW_KEY_STEPS } from "../common/arrowKeys";
import { PanelStage } from "../panel/PanelStage";

/** A close view of the display window in which items are dragged into place. */
export function ArrangementCanvas({ layout }: { layout: CurrentLayout }) {
  const { slots, content } = layout;
  const { panel, appearance } = useCurrentSceneModel();
  const activeItem = useActiveSlot(layout);
  const pickSlot = useEditorStore((state) => state.pickSlot);
  const moveItem = useDesignStore((state) => state.moveItem);
  const removeItem = useDesignStore((state) => state.removeItem);
  const images = useAssetImages();
  const area = useMemo(() => usableArea(panel), [panel]);

  // The design changes once, on release, so a drag is a single undo step.
  const [dragged, setDragged] = useState<{ id: string; position: PointMm } | null>(null);
  const shownSlots = useMemo(
    () =>
      dragged
        ? slots.map((slot) => (slot.id === dragged.id ? { ...slot, ...dragged.position } : slot))
        : slots,
    [slots, dragged],
  );
  const drag = useCallback(
    (slot: MerchandiseSlot, target: PointMm) => {
      const position = keepInside(area, { ...slot, ...target }) ?? target;
      setDragged({ id: slot.id, position });
      return position;
    },
    [area],
  );
  const drop = useCallback(
    (slot: MerchandiseSlot, position: PointMm) => {
      setDragged(null);
      moveItem(slot.id, position);
    },
    [moveItem],
  );

  const handleKey = (event: KeyboardEvent) => {
    if (!activeItem) {
      return;
    }
    const step = ARROW_KEY_STEPS[event.key];
    if (step) {
      event.preventDefault();
      pickSlot(activeItem.id);
      moveItem(activeItem.id, { xMm: activeItem.xMm + step.x, yMm: activeItem.yMm + step.y });
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      removeItem(activeItem.id);
    }
  };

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
          content={content}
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
