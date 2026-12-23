import type { ContentBySlot } from "./assignment";
import type { Design, LayoutConfiguration } from "./design";

function mapValues<T, R>(record: Record<string, T>, change: (value: T) => R): Record<string, R> {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => [key, change(value)]));
}

/** True when any layout, in any mode and on any bag, shows the picture. */
export function isPictureShown(layout: LayoutConfiguration, assetId: string): boolean {
  const isInTemplate = Object.values(layout.predefinedByPanel).some((arrangement) =>
    Object.values(arrangement.contentByTemplate).some((content) =>
      Object.values(content).some((slot) => slot.assetId === assetId),
    ),
  );
  const isInArrangement = Object.values(layout.customByPanel).some((instances) =>
    instances.some((instance) => instance.assetId === assetId),
  );
  return isInTemplate || isInArrangement || layout.fullPanel?.assetId === assetId;
}

type ChangeId = (assetId: string) => string | null;

function changeContentIds(content: ContentBySlot, changeId: ChangeId): ContentBySlot {
  const changed: ContentBySlot = {};
  for (const [slotId, slot] of Object.entries(content)) {
    const assetId = changeId(slot.assetId);
    if (assetId !== null) {
      changed[slotId] = { ...slot, assetId };
    }
  }
  return changed;
}

/** Changes every reference to a picture. Null removes the picture from where it was shown. */
export function withPictureIds(design: Design, changeId: ChangeId): Design {
  const { layout } = design;
  const artworkId = layout.fullPanel && changeId(layout.fullPanel.assetId);
  return {
    ...design,
    assetIds: design.assetIds.map(changeId).filter((id) => id !== null),
    layout: {
      ...layout,
      predefinedByPanel: mapValues(layout.predefinedByPanel, (arrangement) => ({
        ...arrangement,
        contentByTemplate: mapValues(arrangement.contentByTemplate, (content) =>
          changeContentIds(content, changeId),
        ),
      })),
      customByPanel: mapValues(layout.customByPanel, (instances) =>
        instances.map((instance) => {
          const assetId = instance.assetId === null ? null : changeId(instance.assetId);
          return assetId === instance.assetId ? instance : { ...instance, assetId };
        }),
      ),
      fullPanel: layout.fullPanel && artworkId ? { ...layout.fullPanel, assetId: artworkId } : null,
    },
  };
}

/** Removes a picture from the design and from every layout that shows it. */
export function withoutPicture(design: Design, removedId: string): Design {
  return withPictureIds(design, (assetId) => (assetId === removedId ? null : assetId));
}
