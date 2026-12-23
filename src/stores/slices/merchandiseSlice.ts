import { bagRegistry } from "@/config/bags";
import { fillSlots, newSlotContent, withoutSlot, type ContentBySlot } from "@/domain/assignment";
import type { Design, MerchandiseInstance } from "@/domain/design";
import { withoutPicture } from "@/domain/pictureUse";
import type { EditDesign } from "../designStore";

export interface MerchandiseSlice {
  /** Adds pictures and places them in one step, so a single undo reverses an upload. */
  addPictures: (assetIds: readonly string[], placement: ContentBySlot) => void;
  /** Removes a picture from the design, including every layout that shows it. */
  removeAsset: (assetId: string) => void;
  assignAsset: (slotId: string, assetId: string) => void;
  fillAllSlots: (slotIds: readonly string[], assetIds: readonly string[]) => void;
  clearSlot: (slotId: string) => void;
  clearAllSlots: () => void;
}

type ChangeContent = (content: ContentBySlot) => ContentBySlot;

/** Changes which pictures are shown where, in the mode that is active. */
function changeContent(design: Design, change: ChangeContent): Design {
  switch (design.layout.mode) {
    case "predefined":
      return changeTemplateContent(design, change);
    case "custom":
      return changeArrangementContent(design, change);
    case "full-panel":
      // The artwork slice looks after the single picture of this mode.
      return design;
  }
}

/** Items of a free arrangement hold their own picture, so the change is written back to each. */
function changeArrangementContent(design: Design, change: ChangeContent): Design {
  const { panelId } = bagRegistry.get(design.bagId);
  const instances = design.layout.customByPanel[panelId] ?? [];
  const content: ContentBySlot = {};
  for (const { id, assetId } of instances) {
    if (assetId !== null) {
      content[id] = newSlotContent(assetId);
    }
  }
  const changed = change(content);
  if (changed === content) {
    return design;
  }
  const withPicture = (instance: MerchandiseInstance): MerchandiseInstance => {
    const assetId = changed[instance.id]?.assetId ?? null;
    return instance.assetId === assetId ? instance : { ...instance, assetId };
  };
  return {
    ...design,
    layout: {
      ...design.layout,
      customByPanel: { ...design.layout.customByPanel, [panelId]: instances.map(withPicture) },
    },
  };
}

/** Changes the content of the selected layout. Does nothing when no layout is selected. */
function changeTemplateContent(design: Design, change: ChangeContent): Design {
  const { panelId } = bagRegistry.get(design.bagId);
  const arrangement = design.layout.predefinedByPanel[panelId];
  if (!arrangement?.templateId) {
    return design;
  }
  const { templateId, contentByTemplate } = arrangement;
  const content = contentByTemplate[templateId] ?? {};
  const changed = change(content);
  if (changed === content) {
    return design;
  }
  return {
    ...design,
    layout: {
      ...design.layout,
      predefinedByPanel: {
        ...design.layout.predefinedByPanel,
        [panelId]: {
          templateId,
          contentByTemplate: { ...contentByTemplate, [templateId]: changed },
        },
      },
    },
  };
}

export function createMerchandiseSlice(edit: EditDesign): MerchandiseSlice {
  return {
    addPictures: (assetIds, placement) =>
      edit(`add-pictures-${assetIds.join()}`, (design) =>
        changeContent({ ...design, assetIds: [...design.assetIds, ...assetIds] }, (content) => ({
          ...content,
          ...placement,
        })),
      ),
    removeAsset: (assetId) =>
      edit(`remove-asset-${assetId}`, (design) => withoutPicture(design, assetId)),
    assignAsset: (slotId, assetId) =>
      edit(`assign-${slotId}-${assetId}`, (design) =>
        changeContent(design, (content) => ({ ...content, [slotId]: newSlotContent(assetId) })),
      ),
    fillAllSlots: (slotIds, assetIds) =>
      edit(`fill-${assetIds.join()}`, (design) =>
        assetIds.length === 0 ? design : changeContent(design, () => fillSlots(slotIds, assetIds)),
      ),
    clearSlot: (slotId) =>
      edit(`clear-${slotId}`, (design) =>
        changeContent(design, (content) =>
          content[slotId] ? withoutSlot(content, slotId) : content,
        ),
      ),
    clearAllSlots: () =>
      edit("clear-all", (design) =>
        changeContent(design, (content) => (Object.keys(content).length === 0 ? content : {})),
      ),
  };
}
