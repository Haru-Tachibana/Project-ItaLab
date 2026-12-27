import { containedRect } from "@/domain/artwork";
import type { ImageSize } from "@/domain/crop";
import type { SizeMm } from "@/domain/geometry";
import type { MerchandiseSlot } from "@/domain/layout";
import type { DisplayPanelDefinition } from "@/domain/panel";
import { merchandisePath, panelPath, type ShapePath } from "@/domain/shapes";
import { nameFor, type Strings } from "@/i18n";

/** An outline a picture can be cropped to. */
export interface CropShape {
  id: string;
  label: string;
  size: SizeMm;
  outline: ShapePath;
}

/** Offers the shapes for one picture, because some depend on the picture itself. */
export type CropShapesFor = (image: ImageSize) => readonly CropShape[];

/** One shape for each different kind of item in the layout. */
export function itemCropShapes(slots: readonly MerchandiseSlot[], strings: Strings): CropShape[] {
  const shapes = new Map<string, CropShape>();
  for (const { definitionId, orientation, widthMm, heightMm, geometry } of slots) {
    const id = `${definitionId}-${orientation}`;
    const size = { widthMm, heightMm };
    shapes.set(id, {
      id,
      label: `${nameFor(strings.names.merchandise, definitionId)} ${widthMm}×${heightMm}`,
      size,
      outline: merchandisePath(geometry, size),
    });
  }
  return [...shapes.values()];
}

/** The shape of the window, or the whole picture for showing it uncut. */
export function artworkCropShapes(
  panel: DisplayPanelDefinition,
  image: ImageSize,
  strings: Strings,
): CropShape[] {
  const { widthMm, heightMm } = containedRect(image, panel.size);
  const wholePicture = { widthMm, heightMm };
  return [
    {
      id: "panel",
      label: strings.artwork.panelShape(panel.size.widthMm, panel.size.heightMm),
      size: panel.size,
      outline: { pathData: panelPath(panel.shape, panel.size), scaleX: 1, scaleY: 1 },
    },
    {
      id: "whole-picture",
      label: strings.artwork.wholePicture,
      size: wholePicture,
      outline: merchandisePath({ type: "rectangle" }, wholePicture),
    },
  ];
}
