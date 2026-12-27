import { nameFor, useStrings } from "@/i18n";
import { useActiveSlot, type CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { buttonStyles } from "../common/buttonStyles";
import { IconButton } from "../common/IconButton";

/** Steps through the slots and empties the current one. */
export function SlotEditor({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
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
    <div className="flex items-center gap-1 text-sm">
      <div className="mr-auto" aria-live="polite">
        <p className="tabular-nums">{strings.slot.position(index + 1, slots.length)}</p>
        <p className="mt-0.5 text-muted tabular-nums">
          {nameFor(strings.names.merchandise, slot.definitionId)} {slot.widthMm} × {slot.heightMm}{" "}
          mm
        </p>
      </div>
      {content[slot.id] && (
        <button
          type="button"
          className={`${buttonStyles.text} mr-2`}
          onClick={() => {
            clearSlot(slot.id);
            pickSlot(slot.id);
          }}
        >
          {strings.slot.clear}
        </button>
      )}
      <IconButton icon="previous" label={strings.slot.previous} onClick={() => step(-1)} />
      <IconButton icon="next" label={strings.slot.next} onClick={() => step(1)} />
    </div>
  );
}
