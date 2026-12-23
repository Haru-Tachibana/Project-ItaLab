import type { LayoutFilters, LayoutSummary } from "@/domain/layoutSummary";
import { strings } from "@/i18n";
import { ChoiceGroup, type Choice } from "../common/ChoiceGroup";
import { Dropdown } from "../common/Dropdown";

interface LayoutFilterBarProps {
  layouts: readonly LayoutSummary[];
  filters: LayoutFilters;
  onChange: (filters: LayoutFilters) => void;
}

function toChoices<T extends string>(labels: Record<T, string>): Choice<T>[] {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}

const SLOT_COUNT_CHOICES = toChoices(strings.layout.slotCounts);
const STYLE_CHOICES = toChoices(strings.layout.styles);
const ORIENTATION_CHOICES = toChoices(strings.layout.orientations);

export function LayoutFilterBar({ layouts, filters, onChange }: LayoutFilterBarProps) {
  // Only categories that this bag has layouts for are worth offering.
  const categoryChoices = toChoices(strings.layout.categories).filter(
    ({ value }) => value === "all" || layouts.some((summary) => summary.categories.includes(value)),
  );
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
      <ChoiceGroup
        legend={strings.layout.category}
        look="pills"
        choices={categoryChoices}
        value={filters.category}
        onChange={(category) => onChange({ ...filters, category })}
      />
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Dropdown
          label={strings.layout.slotCount}
          choices={SLOT_COUNT_CHOICES}
          value={filters.slotCount}
          onChange={(slotCount) => onChange({ ...filters, slotCount })}
        />
        <Dropdown
          label={strings.layout.style}
          choices={STYLE_CHOICES}
          value={filters.style}
          onChange={(style) => onChange({ ...filters, style })}
        />
        <Dropdown
          label={strings.layout.orientation}
          choices={ORIENTATION_CHOICES}
          value={filters.orientation}
          onChange={(orientation) => onChange({ ...filters, orientation })}
        />
      </div>
    </div>
  );
}
