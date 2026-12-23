import { bagRegistry } from "@/config/bags";
import {
  fillSlots,
  newSlotContent,
  withoutAsset,
  withoutSlot,
  type ContentBySlot,
} from "@/domain/assignment";
import type { Design } from "@/domain/design";
import type { EditDesign } from "../designStore";

export interface MerchandiseSlice {
  /** Adds pictures and places them in one step, so a single undo reverses an upload. */
  addPictures: (assetIds: readonly string[], placement: ContentBySlot) => void;
  /** Removes a picture from the design, including every slot that shows it. */
  removeAsset: (assetId: string) => void;
  assignAsset: (slotId: string, assetId: string) => void;
  fillAllSlots: (slotIds: readonly string[], assetIds: readonly string[]) => void;
  clearSlot: (slotId: string) => void;
  clearAllSlots: () => void;
}

/** Changes the content of the selected layout. Does nothing when no layout is selected. */
function changeContent(design: Design, change: (content: ContentBySlot) => ContentBySlot): Design {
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

function removeAssetEverywhere(design: Design, assetId: string): Design {
  const predefinedByPanel = Object.fromEntries(
    Object.entries(design.layout.predefinedByPanel).map(([panelId, arrangement]) => [
      panelId,
      {
        ...arrangement,
        contentByTemplate: Object.fromEntries(
          Object.entries(arrangement.contentByTemplate).map(([templateId, content]) => [
            templateId,
            withoutAsset(content, assetId),
          ]),
        ),
      },
    ]),
  );
  return {
    ...design,
    assetIds: design.assetIds.filter((id) => id !== assetId),
    layout: { ...design.layout, predefinedByPanel },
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
      edit(`remove-asset-${assetId}`, (design) => removeAssetEverywhere(design, assetId)),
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
