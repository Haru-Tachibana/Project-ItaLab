import { memo } from "react";
import { merchandiseRegistry } from "@/config/merchandise";
import { panelRegistry } from "@/config/panels";
import type { BagAppearance } from "@/domain/design";
import type { LayoutSummary } from "@/domain/layoutSummary";
import { strings } from "@/i18n";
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

/** Lists each kind of merchandise in the layout with its physical size. */
function describeItems({ slots }: LayoutSummary): string {
  const definitionIds = [...new Set(slots.map((slot) => slot.definitionId))];
  return definitionIds
    .map((id) => {
      const { name, dimensions } = merchandiseRegistry.get(id);
      return `${name} ${dimensions.widthMm}×${dimensions.heightMm}`;
    })
    .join(strings.layout.itemSeparator);
}

export const LayoutCard = memo(function LayoutCard(props: LayoutCardProps) {
  const { summary, appearance, isSelected, onSelect } = props;
  const { template, slots } = summary;
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      className="flex h-full w-full flex-col rounded-lg border border-line bg-surface p-3 text-left hover:border-control aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:outline-1 aria-pressed:outline-accent"
      onClick={() => onSelect(template.id)}
    >
      <PanelStage panel={panelRegistry.get(template.panelId)} appearance={appearance}>
        <LayoutRenderer slots={slots} content={NO_CONTENT} images={NO_IMAGES} showEmptySlots />
      </PanelStage>
      <span className="mt-3 font-medium">{template.name}</span>
      <span className="mt-1 text-sm text-muted">{describeItems(summary)}</span>
      <span className="mt-1 text-sm text-muted">
        {strings.layout.slotTotal(slots.length)}
        {summary.compatibility === "fits-with-overlap" && ` · ${strings.layout.overlap}`}
      </span>
    </button>
  );
});
