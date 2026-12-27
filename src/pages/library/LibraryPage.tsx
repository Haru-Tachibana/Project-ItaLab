import { useState } from "react";
import { ChoiceGroup } from "@/components/common/ChoiceGroup";
import { Dropdown } from "@/components/common/Dropdown";
import { PageHeading } from "@/components/common/PageHeading";
import { ItemOutline } from "@/components/merchandise/ItemOutline";
import { bagRegistry } from "@/config/bags";
import { merchandiseRegistry } from "@/config/merchandise";
import { panelRegistry } from "@/config/panels";
import type { SizeMm } from "@/domain/geometry";
import {
  merchandiseFootprint,
  type MerchandiseCategory,
  type MerchandiseDefinition,
} from "@/domain/merchandise";
import { usableArea } from "@/domain/panel";
import { largestTiling } from "@/domain/tiling";
import { nameFor, useStrings } from "@/i18n";
import { useCurrentSceneModel } from "@/stores/sceneModel";

type CategoryFilter = MerchandiseCategory | "all";

const CATEGORIES: CategoryFilter[] = [
  "all",
  ...new Set(merchandiseRegistry.all.map((definition) => definition.category)),
];

function shownSize(definition: MerchandiseDefinition): SizeMm {
  return merchandiseFootprint(definition, definition.orientations[0] ?? "portrait");
}

/** Large enough for every item, so that all of them are drawn at the same scale. */
const COMMON_FRAME: SizeMm = {
  widthMm: Math.max(...merchandiseRegistry.all.map((item) => shownSize(item).widthMm)),
  heightMm: Math.max(...merchandiseRegistry.all.map((item) => shownSize(item).heightMm)),
};

/** Every kind of merchandise with its physical size, and how many of it a bag holds. */
export function LibraryPage() {
  const strings = useStrings();
  const currentBag = useCurrentSceneModel().bag;
  const [bagId, setBagId] = useState(currentBag.id);
  const [category, setCategory] = useState<CategoryFilter>("all");
  const area = usableArea(panelRegistry.get(bagRegistry.get(bagId).panelId));
  const definitions = merchandiseRegistry.all.filter(
    (definition) => category === "all" || definition.category === category,
  );

  return (
    <div className="space-y-8">
      <PageHeading title={strings.nav.library} intro={strings.library.intro} />
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <ChoiceGroup
          legend={strings.layout.category}
          look="pills"
          choices={CATEGORIES.map((value) => ({ value, label: strings.layout.categories[value] }))}
          value={category}
          onChange={setCategory}
        />
        <Dropdown
          label={strings.library.bag}
          choices={bagRegistry.all.map(({ id }) => ({
            value: id,
            label: nameFor(strings.names.bags, id).name,
          }))}
          value={bagId}
          onChange={setBagId}
        />
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-5">
        {definitions.map((definition) => (
          <li key={definition.id}>
            <LibraryItem definition={definition} area={area} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function LibraryItem({ definition, area }: { definition: MerchandiseDefinition; area: SizeMm }) {
  const strings = useStrings();
  const size = shownSize(definition);
  const count = largestTiling(area, definition);
  return (
    <>
      <div className="rounded-3xl bg-stage p-4">
        <ItemOutline
          geometry={definition.geometry}
          size={size}
          frame={COMMON_FRAME}
          className="h-40 w-full"
        />
      </div>
      <h2 className="mt-3 font-sans text-base">
        {nameFor(strings.names.merchandise, definition.id)}
      </h2>
      <p className="text-sm text-muted tabular-nums">
        {size.widthMm} × {size.heightMm} mm
      </p>
      <p className="text-sm text-muted tabular-nums">
        {count > 0 ? strings.library.count(count) : strings.library.tooLarge}
      </p>
    </>
  );
}
