import { coverSourceRect, type ImageSize, type SourceRect } from "./crop";
import type { FullPanelArtwork } from "./design";
import type { RectMm, SizeMm } from "./geometry";

export const ARTWORK_FIT_MODES = ["cover", "contain", "stretch"] as const;
export type ArtworkFitMode = FullPanelArtwork["fitMode"];

export interface ArtworkPlacement {
  /** The part of the picture that is shown, in its own pixels. */
  source: SourceRect;
  /** Where it goes, in panel millimetres. */
  destination: RectMm;
}

/** The largest centred rectangle with the picture's shape that fits inside the box. */
export function containedRect(image: ImageSize, box: SizeMm): RectMm {
  const scale = Math.min(box.widthMm / image.width, box.heightMm / image.height);
  const widthMm = image.width * scale;
  const heightMm = image.height * scale;
  return {
    xMm: (box.widthMm - widthMm) / 2,
    yMm: (box.heightMm - heightMm) / 2,
    widthMm,
    heightMm,
  };
}

/** Fits one picture to the whole display window. */
export function placeArtwork(
  image: ImageSize,
  panel: SizeMm,
  fitMode: ArtworkFitMode,
): ArtworkPlacement {
  const wholePicture = { x: 0, y: 0, ...image };
  const wholePanel = { xMm: 0, yMm: 0, widthMm: panel.widthMm, heightMm: panel.heightMm };
  switch (fitMode) {
    case "cover":
      return {
        source: coverSourceRect(image, panel.widthMm / panel.heightMm),
        destination: wholePanel,
      };
    case "contain":
      return { source: wholePicture, destination: containedRect(image, panel) };
    case "stretch":
      return { source: wholePicture, destination: wholePanel };
  }
}
