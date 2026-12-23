import { useState } from "react";
import { merchandiseRegistry } from "@/config/merchandise";
import { fittingOrientation } from "@/domain/customArrangement";
import {
  merchandiseFootprint,
  type MerchandiseCategory,
  type MerchandiseDefinition,
} from "@/domain/merchandise";
import { usableArea } from "@/domain/panel";
import { merchandisePath } from "@/domain/shapes";
import { strings } from "@/i18n";
import { useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { ChoiceGroup } from "../common/ChoiceGroup";

const CATEGORIES = [...new Set(merchandiseRegistry.all.map((definition) => definition.category))];

/** Every kind of merchandise that fits the panel. Choosing one puts it on the panel. */
export function AddItems() {
  const [category, setCategory] = useState<MerchandiseCategory>(CATEGORIES[0] ?? "card");
  const { panel } = useCurrentSceneModel();
  const addItem = useDesignStore((state) => state.addItem);
  const pickSlot = useEditorStore((state) => state.pickSlot);
  const area = usableArea(panel);
  const definitions = merchandiseRegistry.all.filter(
    (definition) =>
      definition.category === category && fittingOrientation(area, definition) !== null,
  );

  return (
    <div className="space-y-3">
      <ChoiceGroup
        legend={strings.layout.category}
        look="pills"
        choices={CATEGORIES.map((value) => ({ value, label: strings.layout.categories[value] }))}
        value={category}
        onChange={setCategory}
      />
      <ul className="grid grid-cols-4 gap-2">
        {definitions.map((definition) => (
          <li key={definition.id}>
            <ItemTile definition={definition} onAdd={() => pickSlot(addItem(definition.id))} />
          </li>
        ))}
      </ul>
    </div>
  );
}

interface ItemTileProps {
  definition: MerchandiseDefinition;
  onAdd: () => void;
}

/** Room for the outline's own thickness, in millimetres. */
const OUTLINE_MARGIN_MM = 3;

function ItemTile({ definition, onAdd }: ItemTileProps) {
  const { name, geometry, orientations } = definition;
  const size = merchandiseFootprint(definition, orientations[0] ?? "portrait");
  const outline = merchandisePath(geometry, size);
  const viewWidth = size.widthMm + OUTLINE_MARGIN_MM * 2;
  const viewHeight = size.heightMm + OUTLINE_MARGIN_MM * 2;
  return (
    <button
      type="button"
      aria-label={strings.arrangement.add(name)}
      className="flex w-full flex-col items-center rounded-2xl bg-stage px-0.5 pt-2.5 pb-2 text-xs transition-colors hover:bg-stage-strong"
      onClick={onAdd}
    >
      <svg
        viewBox={`${-OUTLINE_MARGIN_MM} ${-OUTLINE_MARGIN_MM} ${viewWidth} ${viewHeight}`}
        className="mb-1.5 h-8 w-full"
        aria-hidden="true"
      >
        <path
          d={outline.pathData}
          transform={`scale(${outline.scaleX} ${outline.scaleY})`}
          className="fill-canvas stroke-accent stroke-[1.5]"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span>{name}</span>
      <span className="mt-0.5 text-muted tabular-nums">
        {size.widthMm}×{size.heightMm}
      </span>
    </button>
  );
}
