import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { keepInside } from "@/domain/customArrangement";
import type { PointMm } from "@/domain/geometry";
import type { MerchandiseSlot } from "@/domain/layout";
import { usableArea } from "@/domain/panel";
import { useActiveSlot, type CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { ARROW_KEY_STEPS } from "../common/arrowKeys";

type LiveChange = PointMm & Pick<MerchandiseSlot, "id" | "rotationDegrees">;

/**
 * Moving and turning items by hand. While a gesture lasts, only this view changes. The design
 * changes once, on release, so every gesture is a single undo step.
 */
export function useItemGestures(layout: CurrentLayout) {
  const { slots } = layout;
  const { panel } = useCurrentSceneModel();
  const activeItem = useActiveSlot(layout);
  const pickSlot = useEditorStore((state) => state.pickSlot);
  const moveItem = useDesignStore((state) => state.moveItem);
  const rotateItem = useDesignStore((state) => state.rotateItem);
  const removeItem = useDesignStore((state) => state.removeItem);
  const area = useMemo(() => usableArea(panel), [panel]);

  const [live, setLive] = useState<LiveChange | null>(null);
  /** The latest change, for the release that may come before the next redraw. */
  const latest = useRef<LiveChange | null>(null);
  const showLive = useCallback((change: LiveChange | null) => {
    latest.current = change;
    setLive(change);
  }, []);
  const shownSlots = useMemo(
    () => (live ? slots.map((slot) => (slot.id === live.id ? { ...slot, ...live } : slot)) : slots),
    [slots, live],
  );

  const drag = useCallback(
    (slot: MerchandiseSlot, target: PointMm) => {
      const position = keepInside(area, { ...slot, ...target }) ?? target;
      showLive({ id: slot.id, rotationDegrees: slot.rotationDegrees, ...position });
      return position;
    },
    [area, showLive],
  );
  const drop = useCallback(
    (slot: MerchandiseSlot, position: PointMm) => {
      showLive(null);
      moveItem(slot.id, position);
    },
    [moveItem, showLive],
  );

  /** Turns from where the item started, so being pushed inwards does not add up. */
  const turn = (slotId: string, rotationDegrees: number): MerchandiseSlot => {
    const slot = slots.find((candidate) => candidate.id === slotId);
    if (!slot) {
      throw new Error(`Unknown item: ${slotId}`);
    }
    const position = keepInside(area, { ...slot, rotationDegrees });
    if (position) {
      showLive({ id: slotId, rotationDegrees, ...position });
    }
    return { ...slot, ...latest.current };
  };
  const endTurn = (slotId: string) => {
    const change = latest.current;
    showLive(null);
    if (change) {
      rotateItem(slotId, change.rotationDegrees);
    }
  };

  /** Nudges or removes the current item. Returns true when the key was used. */
  const handleKey = (event: KeyboardEvent): boolean => {
    const step = ARROW_KEY_STEPS[event.key];
    const isRemoval = event.key === "Delete" || event.key === "Backspace";
    if (!activeItem || (!step && !isRemoval)) {
      return false;
    }
    event.preventDefault();
    if (step) {
      pickSlot(activeItem.id);
      moveItem(activeItem.id, { xMm: activeItem.xMm + step.x, yMm: activeItem.yMm + step.y });
    } else {
      removeItem(activeItem.id);
    }
    return true;
  };

  return {
    shownSlots,
    activeItem: shownSlots.find((slot) => slot.id === activeItem?.id) ?? null,
    drag,
    drop,
    turn,
    endTurn,
    handleKey,
  };
}
