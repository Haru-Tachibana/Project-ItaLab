import { useState } from "react";
import { matchesFilters, NO_LAYOUT_FILTERS } from "@/domain/layoutSummary";
import { layoutName, useStrings } from "@/i18n";
import { useAvailableLayouts, usePredefinedLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { buttonStyles } from "../common/buttonStyles";
import { LayoutCard } from "./LayoutCard";
import { LayoutFilterBar } from "./LayoutFilterBar";

/** The ready-made layouts for the current panel, with filters. */
export function LayoutGallery() {
  const strings = useStrings();
  const { appearance } = useCurrentSceneModel();
  const { template: selected } = usePredefinedLayout();
  const selectTemplate = useDesignStore((state) => state.selectTemplate);
  const layouts = useAvailableLayouts();
  const [filters, setFilters] = useState(NO_LAYOUT_FILTERS);
  const visibleLayouts = layouts.filter((summary) => matchesFilters(summary, filters));

  return (
    <div className="space-y-6">
      <LayoutFilterBar layouts={layouts} filters={filters} onChange={setFilters} />
      <p className="text-sm text-muted" aria-live="polite">
        {strings.layout.resultCount(visibleLayouts.length)}
        {selected && ` · ${strings.layout.selected(layoutName(selected, strings))}`}
      </p>
      {visibleLayouts.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-3 xl:grid-cols-4">
          {visibleLayouts.map((summary) => (
            <li key={summary.template.id}>
              <LayoutCard
                summary={summary}
                appearance={appearance}
                isSelected={summary.template.id === selected?.id}
                onSelect={selectTemplate}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-4 rounded-3xl bg-stage p-8">
          <p>{strings.layout.noResults}</p>
          <button
            type="button"
            className={buttonStyles.primary}
            onClick={() => setFilters(NO_LAYOUT_FILTERS)}
          >
            {strings.layout.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}
