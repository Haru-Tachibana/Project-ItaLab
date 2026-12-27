import { useMemo } from "react";
import { panelRegistry } from "@/config/panels";
import type { BagDefinition } from "@/domain/bag";
import type { SizeMm } from "@/domain/geometry";
import { usableArea } from "@/domain/panel";
import { nameFor, useStrings } from "@/i18n";
import { buildDefaultSceneModel } from "@/stores/sceneModel";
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
  const strings = useStrings();
  const { name, description } = nameFor(strings.names.bags, bag.id);
  const model = useMemo(() => buildDefaultSceneModel(bag.id), [bag.id]);
  const panel = panelRegistry.get(bag.panelId);
  const usable = usableArea(panel);
  const hasReducedArea =
    usable.widthMm < panel.size.widthMm || usable.heightMm < panel.size.heightMm;
  const outerPrefix = bag.outerSizeVerified ? "" : `${strings.common.approximate} `;

  return (
    <article className="group relative">
      <div className="bag-backdrop stitched rounded-[2rem] p-5 transition group-hover:-translate-y-1 group-hover:-rotate-1">
        <BagPreview model={model} label={name} className="h-72" />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-2">
        <h2 className="text-xl">
          {/* The button covers the whole card, so the picture can be clicked too. */}
          <button
            type="button"
            aria-label={`${strings.catalogue.select} ${name}`}
            className="after:absolute after:inset-0 after:rounded-3xl"
            onClick={onSelect}
          >
            {name}
          </button>
        </h2>
        {isSelected && (
          <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs">
            {strings.catalogue.selected}
          </span>
        )}
      </div>
      <p className="mt-0.5 text-sm text-muted">{description}</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-sm tabular-nums">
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
    </article>
  );
}
