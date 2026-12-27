import { memo } from "react";
import { merchandiseRegistry } from "@/config/merchandise";
import { panelRegistry } from "@/config/panels";
import type { BagAppearance } from "@/domain/design";
import type { LayoutSummary } from "@/domain/layoutSummary";
import { layoutName, nameFor, type Strings, useStrings } from "@/i18n";
import { LayoutRenderer } from "@/rendering/LayoutRenderer";
import { PanelStage } from "../panel/PanelStage";

interface LayoutCardProps {
  summary: LayoutSummary;
  appearance: BagAppearance;
  isSelected: boolean;
  onSelect: (templateId: string) => void;
}

const NO_CONTENT = {};
const NO_IMAGES = {};

/** The size of the merchandise, with its kind only where the name of the layout leaves it open. */
function describeItems({ slots }: LayoutSummary, strings: Strings): string {
  const definitionIds = [...new Set(slots.map((slot) => slot.definitionId))];
  const isMixed = definitionIds.length > 1;
  return definitionIds
    .map((id) => {
      const { dimensions } = merchandiseRegistry.get(id);
      const size = `${dimensions.widthMm}×${dimensions.heightMm} mm`;
      return isMixed ? `${nameFor(strings.names.merchandise, id)} ${size}` : size;
    })
    .join(strings.layout.itemSeparator);
}

export const LayoutCard = memo(function LayoutCard(props: LayoutCardProps) {
  const { summary, appearance, isSelected, onSelect } = props;
  const strings = useStrings();
  const { template, slots } = summary;
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      className="group flex w-full flex-col text-left"
      onClick={() => onSelect(template.id)}
    >
      <span className="block w-full rounded-3xl border-3 border-transparent bg-stage p-2.5 sm:p-4 transition group-hover:-translate-y-1 group-hover:bg-stage-strong group-aria-pressed:border-accent">
        <PanelStage panel={panelRegistry.get(template.panelId)} appearance={appearance}>
          <LayoutRenderer slots={slots} content={NO_CONTENT} images={NO_IMAGES} showEmptySlots />
        </PanelStage>
      </span>
      <span className="mt-3">{layoutName(template, strings)}</span>
      <span className="mt-0.5 text-sm text-muted">
        {describeItems(summary, strings)} · {strings.layout.slotTotal(slots.length)}
        {summary.compatibility === "fits-with-overlap" && ` · ${strings.layout.overlap}`}
      </span>
    </button>
  );
});
