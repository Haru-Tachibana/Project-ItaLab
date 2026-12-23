import { Group, Image as KonvaImage } from "react-konva";
import { placeArtwork } from "@/domain/artwork";
import type { FullPanelArtwork } from "@/domain/design";
import type { SizeMm } from "@/domain/geometry";

interface ArtworkRendererProps {
  artwork: FullPanelArtwork;
  image: HTMLImageElement | undefined;
  panel: SizeMm;
}

/** Draws one picture across the display window. The panel around it does the clipping. */
export function ArtworkRenderer({ artwork, image, panel }: ArtworkRendererProps) {
  if (!image) {
    return null;
  }
  const size = { width: image.naturalWidth, height: image.naturalHeight };
  const { source, destination } = placeArtwork(size, panel, artwork.fitMode);
  const centre = { x: panel.widthMm / 2, y: panel.heightMm / 2 };
  return (
    <Group
      {...centre}
      offsetX={centre.x}
      offsetY={centre.y}
      rotation={artwork.rotationDegrees}
      listening={false}
    >
      <KonvaImage
        image={image}
        crop={source}
        x={destination.xMm}
        y={destination.yMm}
        width={destination.widthMm}
        height={destination.heightMm}
      />
    </Group>
  );
}
