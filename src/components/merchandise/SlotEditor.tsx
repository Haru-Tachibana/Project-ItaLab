import { merchandiseRegistry } from "@/config/merchandise";
import { strings } from "@/i18n";
import { useActiveSlot, type CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { buttonStyles } from "../common/buttonStyles";

/** Steps through the slots and empties the current one. */
export function SlotEditor({ layout }: { layout: CurrentLayout }) {
  const { slots, content } = layout;
  const slot = useActiveSlot(layout);
  const pickSlot = useEditorStore((state) => state.pickSlot);
  const clearSlot = useDesignStore((state) => state.clearSlot);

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
      {content[slot.id] ? (
        <button
          type="button"
          className={`${buttonStyles.secondary} w-full`}
          onClick={() => {
            clearSlot(slot.id);
            pickSlot(slot.id);
          }}
        >
          {strings.slot.clear}
        </button>
      ) : (
        <p className="text-sm text-muted">{strings.slot.empty}</p>
      )}
    </div>
  );
}
