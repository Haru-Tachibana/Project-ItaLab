import { merchandiseRegistry } from "@/config/merchandise";
import { ROTATION_LIMITS } from "@/domain/crop";
import { fitsAtAnyAngle } from "@/domain/customArrangement";
import { usableArea } from "@/domain/panel";
import { useStrings } from "@/i18n";
import { useActiveSlot, type CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { IconButton } from "../common/IconButton";
import { Slider } from "../common/Slider";
import { SlotEditor } from "./SlotEditor";

/** Turns, restacks, copies and removes the current item of a free arrangement. */
export function ItemEditor({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  const item = useActiveSlot(layout);
  const { panel } = useCurrentSceneModel();
  const pickSlot = useEditorStore((state) => state.pickSlot);
  const { rotateItem, switchItemOrientation, restackItem, duplicateItem, removeItem } =
    useDesignStore();
  if (!item) {
    return null;
  }

  const definition = merchandiseRegistry.get(item.definitionId);
  const labels = strings.arrangement;
  /** Keeps working on the same item, even when it was only the current one by default. */
  const adjust = (change: (itemId: string) => void) => () => {
    pickSlot(item.id);
    change(item.id);
  };

  return (
    <div className="space-y-3">
      <SlotEditor layout={layout} />
      {definition.rotation.enabled && (
        <Slider
          label={labels.rotation}
          unit="°"
          limits={ROTATION_LIMITS}
          value={item.rotationDegrees}
          onChange={(degrees) => adjust((itemId) => rotateItem(itemId, degrees))()}
        />
      )}
      {!fitsAtAnyAngle(usableArea(panel), item) && (
        <p className="text-xs text-muted">{labels.rotationLimited}</p>
      )}
      <div className="flex justify-between">
        <IconButton
          icon="orientation"
          label={labels.switchOrientation}
          disabled={definition.orientations.length < 2}
          onClick={adjust(switchItemOrientation)}
        />
        <IconButton
          icon="toFront"
          label={labels.toFront}
          onClick={adjust((itemId) => restackItem(itemId, "front"))}
        />
        <IconButton
          icon="toBack"
          label={labels.toBack}
          onClick={adjust((itemId) => restackItem(itemId, "back"))}
        />
        <IconButton
          icon="duplicate"
          label={labels.duplicate}
          onClick={() => pickSlot(duplicateItem(item.id))}
        />
        <IconButton icon="remove" label={labels.remove} onClick={() => removeItem(item.id)} />
      </div>
    </div>
  );
}
