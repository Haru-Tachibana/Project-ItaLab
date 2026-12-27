import { useState } from "react";
import { merchandiseRegistry } from "@/config/merchandise";
import { fittingOrientation } from "@/domain/customArrangement";
import {
  merchandiseFootprint,
  type MerchandiseCategory,
  type MerchandiseDefinition,
} from "@/domain/merchandise";
import { usableArea } from "@/domain/panel";
import { nameFor, useStrings } from "@/i18n";
import { useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { ItemOutline } from "./ItemOutline";

const CATEGORIES = [...new Set(merchandiseRegistry.all.map((definition) => definition.category))];

/** Every kind of merchandise that fits the panel. Choosing one puts it on the panel. */
export function AddItems() {
  const strings = useStrings();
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

function ItemTile({ definition, onAdd }: ItemTileProps) {
  const strings = useStrings();
  const { id, geometry, orientations } = definition;
  const name = nameFor(strings.names.merchandise, id);
  const size = merchandiseFootprint(definition, orientations[0] ?? "portrait");
  return (
    <button
      type="button"
      aria-label={strings.arrangement.add(name)}
      className="flex w-full flex-col items-center rounded-2xl bg-stage px-0.5 pt-2.5 pb-2 text-xs transition-colors hover:bg-stage-strong"
      onClick={onAdd}
    >
      <ItemOutline geometry={geometry} size={size} className="mb-1.5 h-8 w-full" />
      <span>{name}</span>
      <span className="mt-0.5 text-muted tabular-nums">
        {size.widthMm}×{size.heightMm}
      </span>
    </button>
  );
}
