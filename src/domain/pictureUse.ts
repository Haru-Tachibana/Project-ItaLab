import { withoutAsset } from "./assignment";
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

/** Removes a picture from the design and from every layout that shows it. */
export function withoutPicture(design: Design, assetId: string): Design {
  const { layout } = design;
  return {
    ...design,
    assetIds: design.assetIds.filter((id) => id !== assetId),
    layout: {
      ...layout,
      predefinedByPanel: mapValues(layout.predefinedByPanel, (arrangement) => ({
        ...arrangement,
        contentByTemplate: mapValues(arrangement.contentByTemplate, (content) =>
          withoutAsset(content, assetId),
        ),
      })),
      customByPanel: mapValues(layout.customByPanel, (instances) =>
        instances.map((instance) =>
          instance.assetId === assetId ? { ...instance, assetId: null } : instance,
        ),
      ),
      fullPanel: layout.fullPanel?.assetId === assetId ? null : layout.fullPanel,
    },
  };
}
