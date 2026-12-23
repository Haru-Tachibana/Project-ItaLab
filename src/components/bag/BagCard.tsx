import { useMemo } from "react";
import { panelRegistry } from "@/config/panels";
import type { BagDefinition } from "@/domain/bag";
import type { SizeMm } from "@/domain/geometry";
import { usableArea } from "@/domain/panel";
import { strings } from "@/i18n";
import { buildDefaultSceneModel } from "@/stores/sceneModel";
import { buttonStyles } from "../common/buttonStyles";
import { BagPreview } from "./BagPreview";

interface BagCardProps {
  bag: BagDefinition;
  isSelected: boolean;
  onSelect: () => void;
}

function formatSize({ widthMm, heightMm }: SizeMm): string {
  return `${widthMm} × ${heightMm} mm`;
}

export function BagCard({ bag, isSelected, onSelect }: BagCardProps) {
  const model = useMemo(() => buildDefaultSceneModel(bag.id), [bag.id]);
  const panel = panelRegistry.get(bag.panelId);
  const usable = usableArea(panel);
  const hasReducedArea =
    usable.widthMm < panel.size.widthMm || usable.heightMm < panel.size.heightMm;
  const outerPrefix = bag.outerSizeVerified ? "" : `${strings.common.approximate} `;

  return (
    <article className="flex h-full flex-col rounded-lg border border-line bg-surface p-4">
      <BagPreview model={model} label={bag.name} className="h-64" />
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-medium">{bag.name}</h2>
        {isSelected && (
          <span className="text-sm text-accent-strong">{strings.catalogue.selected}</span>
        )}
      </div>
      <p className="mt-1 text-sm text-muted">{bag.description}</p>
      <dl className="mt-3 mb-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm tabular-nums">
        <dt className="text-muted">{strings.catalogue.outerSize}</dt>
        <dd>{outerPrefix + formatSize(bag.outerSize)}</dd>
        <dt className="text-muted">{strings.catalogue.panelSize}</dt>
        <dd>{formatSize(panel.size)}</dd>
        {hasReducedArea && (
          <>
            <dt className="text-muted">{strings.catalogue.usableSize}</dt>
            <dd>{formatSize(usable)}</dd>
          </>
        )}
      </dl>
      <button
        type="button"
        className={`${isSelected ? buttonStyles.primary : buttonStyles.secondary} mt-auto w-full`}
        aria-label={`${strings.catalogue.select} ${bag.name}`}
        onClick={onSelect}
      >
        {strings.catalogue.select}
      </button>
    </article>
  );
}
