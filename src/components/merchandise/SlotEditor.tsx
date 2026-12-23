import { merchandiseRegistry } from "@/config/merchandise";
import { DEFAULT_CROP } from "@/domain/crop";
import { strings } from "@/i18n";
import { useAssetStore } from "@/stores/assetStore";
import { useActiveSlot, type CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { buttonStyles } from "../common/buttonStyles";
import { ImageCropper } from "./ImageCropper";

const QUARTER_TURNS_PER_ROTATION = 4;

/** Steps through the slots and adjusts the picture in the current one. */
export function SlotEditor({ layout }: { layout: CurrentLayout }) {
  const { slots, content } = layout;
  const slot = useActiveSlot(layout);
  const pickSlot = useEditorStore((state) => state.pickSlot);
  const updateSlotContent = useDesignStore((state) => state.updateSlotContent);
  const clearSlot = useDesignStore((state) => state.clearSlot);
  const slotContent = slot ? content[slot.id] : undefined;
  const asset = useAssetStore((state) => slotContent && state.assets[slotContent.assetId]);

  if (!slot) {
    return null;
  }
  const index = slots.indexOf(slot);
  const step = (offset: number) => {
    const target = slots[(index + offset + slots.length) % slots.length];
    if (target) {
      pickSlot(target.id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button type="button" className={buttonStyles.secondary} onClick={() => step(-1)}>
          {strings.slot.previous}
        </button>
        <p className="text-center text-sm" aria-live="polite">
          <span className="block font-medium tabular-nums">
            {strings.slot.position(index + 1, slots.length)}
          </span>
          <span className="block text-muted">
            {merchandiseRegistry.get(slot.definitionId).name}
          </span>
          <span className="block text-muted tabular-nums">
            {slot.widthMm} × {slot.heightMm} mm
          </span>
        </p>
        <button type="button" className={buttonStyles.secondary} onClick={() => step(1)}>
          {strings.slot.next}
        </button>
      </div>
      {slotContent && asset ? (
        <>
          <ImageCropper
            image={asset.preview}
            size={slot}
            geometry={slot.geometry}
            crop={slotContent.crop}
            quarterTurns={slotContent.quarterTurns}
            onChange={(crop) => updateSlotContent(slot.id, { crop })}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={buttonStyles.secondary}
              onClick={() =>
                updateSlotContent(slot.id, {
                  quarterTurns: (slotContent.quarterTurns + 1) % QUARTER_TURNS_PER_ROTATION,
                })
              }
            >
              {strings.slot.rotate}
            </button>
            <button
              type="button"
              className={buttonStyles.secondary}
              onClick={() => updateSlotContent(slot.id, { crop: DEFAULT_CROP, quarterTurns: 0 })}
            >
              {strings.slot.reset}
            </button>
            <button
              type="button"
              className={buttonStyles.secondary}
              onClick={() => {
                clearSlot(slot.id);
                pickSlot(slot.id);
              }}
            >
              {strings.slot.clear}
            </button>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted">{strings.slot.empty}</p>
      )}
    </div>
  );
}
