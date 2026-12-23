import { bagRegistry } from "@/config/bags";
import { merchandiseRegistry } from "@/config/merchandise";
import { panelRegistry } from "@/config/panels";
import type { ContentBySlot } from "@/domain/assignment";
import {
  findPlaceFor,
  fittingOrientation,
  inStackingOrder,
  keepInside,
  nextZIndex,
  resolveInstance,
  restack,
} from "@/domain/customArrangement";
import type { Design, MerchandiseInstance } from "@/domain/design";
import type { PointMm, RectMm } from "@/domain/geometry";
import type { MerchandiseSlot } from "@/domain/layout";
import { merchandiseFootprint } from "@/domain/merchandise";
import { usableArea } from "@/domain/panel";
import type { EditDesign } from "../designStore";

/** Edits the free arrangement of the current panel. Every change keeps items inside it. */
export interface ArrangementSlice {
  /** Adds an item where there is room and returns its ID. */
  addItem: (definitionId: string) => string;
  moveItem: (itemId: string, position: PointMm) => void;
  /** Shifts the item inwards if needed. An angle at which it cannot fit is ignored. */
  rotateItem: (itemId: string, rotationDegrees: number) => void;
  /** Swaps portrait and landscape around the item's centre, with the picture upright. */
  switchItemOrientation: (itemId: string) => void;
  restackItem: (itemId: string, destination: "front" | "back") => void;
  /** Copies an item with its picture and returns the ID of the copy. */
  duplicateItem: (itemId: string) => string;
  removeItem: (itemId: string) => void;
  removeAllItems: () => void;
  /** Starts a free arrangement from a predefined layout, which itself stays as it is. */
  startFromLayout: (slots: readonly MerchandiseSlot[], content: ContentBySlot) => void;
}

type Instances = readonly MerchandiseInstance[];

function currentPanelId(design: Design): string {
  return bagRegistry.get(design.bagId).panelId;
}

function changeInstances(
  design: Design,
  change: (instances: Instances, area: RectMm) => Instances,
): Design {
  const panelId = currentPanelId(design);
  const instances = design.layout.customByPanel[panelId] ?? [];
  const changed = change(instances, usableArea(panelRegistry.get(panelId)));
  if (changed === instances) {
    return design;
  }
  return {
    ...design,
    layout: {
      ...design.layout,
      customByPanel: { ...design.layout.customByPanel, [panelId]: [...changed] },
    },
  };
}

/** Applies changes to one item, moved inside the panel. Does nothing when it would not fit. */
function adjustItem(
  instances: Instances,
  area: RectMm,
  itemId: string,
  adjust: (instance: MerchandiseInstance) => MerchandiseInstance,
): Instances {
  const instance = instances.find((candidate) => candidate.id === itemId);
  if (!instance) {
    return instances;
  }
  const adjusted = adjust(instance);
  const position = keepInside(area, resolveInstance(adjusted, merchandiseRegistry.get));
  if (!position) {
    return instances;
  }
  const isUnchanged =
    adjusted.orientation === instance.orientation &&
    adjusted.rotationDegrees === instance.rotationDegrees &&
    position.xMm === instance.position.xMm &&
    position.yMm === instance.position.yMm;
  return isUnchanged
    ? instances
    : instances.map((candidate) =>
        candidate === instance ? { ...adjusted, position } : candidate,
      );
}

function switchOrientation(instance: MerchandiseInstance): MerchandiseInstance {
  const definition = merchandiseRegistry.get(instance.definitionId);
  const orientation = instance.orientation === "portrait" ? "landscape" : "portrait";
  if (!definition.orientations.includes(orientation)) {
    return instance;
  }
  const before = merchandiseFootprint(definition, instance.orientation);
  const after = merchandiseFootprint(definition, orientation);
  return {
    ...instance,
    orientation,
    position: {
      xMm: instance.position.xMm + (before.widthMm - after.widthMm) / 2,
      yMm: instance.position.yMm + (before.heightMm - after.heightMm) / 2,
    },
  };
}

function placeNewItem(instances: Instances, area: RectMm, item: MerchandiseInstance): Instances {
  const resolved = resolveInstance(item, merchandiseRegistry.get);
  const others = instances.map((instance) => resolveInstance(instance, merchandiseRegistry.get));
  const position = keepInside(area, { ...resolved, ...findPlaceFor(resolved, area, others) });
  return position
    ? [...instances, { ...item, position, zIndex: nextZIndex(instances) }]
    : instances;
}

export function createArrangementSlice(edit: EditDesign): ArrangementSlice {
  const editItem = (
    editKey: string,
    itemId: string,
    adjust: (instance: MerchandiseInstance) => MerchandiseInstance,
  ) => {
    edit(`${editKey}-${itemId}`, (design) =>
      changeInstances(design, (instances, area) => adjustItem(instances, area, itemId, adjust)),
    );
  };

  return {
    addItem: (definitionId) => {
      const id = crypto.randomUUID();
      const definition = merchandiseRegistry.get(definitionId);
      edit(`add-item-${id}`, (design) =>
        changeInstances(design, (instances, area) => {
          const orientation = fittingOrientation(area, definition);
          return orientation === null
            ? instances
            : placeNewItem(instances, area, {
                id,
                definitionId,
                assetId: null,
                orientation,
                rotationDegrees: definition.rotation.defaultDegrees,
                position: { xMm: 0, yMm: 0 },
                zIndex: 0,
              });
        }),
      );
      return id;
    },
    moveItem: (itemId, position) =>
      editItem("move-item", itemId, (instance) => ({ ...instance, position })),
    rotateItem: (itemId, rotationDegrees) =>
      editItem("rotate-item", itemId, (instance) => ({ ...instance, rotationDegrees })),
    switchItemOrientation: (itemId) => editItem("switch-item", itemId, switchOrientation),
    restackItem: (itemId, destination) =>
      edit(`restack-${itemId}-${destination}`, (design) =>
        changeInstances(design, (instances) => {
          const outermost = inStackingOrder(instances).at(destination === "front" ? -1 : 0);
          return outermost?.id === itemId ? instances : restack(instances, itemId, destination);
        }),
      ),
    duplicateItem: (itemId) => {
      const id = crypto.randomUUID();
      edit(`duplicate-item-${id}`, (design) =>
        changeInstances(design, (instances, area) => {
          const original = instances.find((instance) => instance.id === itemId);
          return original ? placeNewItem(instances, area, { ...original, id }) : instances;
        }),
      );
      return id;
    },
    removeItem: (itemId) =>
      edit(`remove-item-${itemId}`, (design) =>
        changeInstances(design, (instances) =>
          instances.filter((instance) => instance.id !== itemId),
        ),
      ),
    removeAllItems: () =>
      edit("remove-all-items", (design) =>
        changeInstances(design, (instances) => (instances.length === 0 ? instances : [])),
      ),
    startFromLayout: (slots, content) =>
      edit("start-from-layout", (design) =>
        changeInstances(design, () =>
          slots.map((slot, zIndex) => ({
            id: crypto.randomUUID(),
            definitionId: slot.definitionId,
            assetId: content[slot.id]?.assetId ?? null,
            orientation: slot.orientation,
            rotationDegrees: slot.rotationDegrees,
            position: { xMm: slot.xMm, yMm: slot.yMm },
            zIndex,
          })),
        ),
      ),
  };
}
