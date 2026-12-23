import type { DisplayPanelDefinition } from "@/domain/panel";
import { ArtworkRenderer } from "@/rendering/ArtworkRenderer";
import { LayoutRenderer, type ImagesByAssetId } from "@/rendering/LayoutRenderer";
import type { CurrentLayout } from "@/stores/currentLayout";

interface LayoutContentsProps {
  layout: CurrentLayout;
  panel: DisplayPanelDefinition;
  images: ImagesByAssetId;
  showEmptySlots?: boolean;
}

/** Everything inside the display window, whichever layout mode is active. */
export function LayoutContents({
  layout,
  panel,
  images,
  showEmptySlots = false,
}: LayoutContentsProps) {
  const { artwork, slots, content } = layout;
  if (artwork) {
    return <ArtworkRenderer artwork={artwork} image={images[artwork.assetId]} panel={panel.size} />;
  }
  return (
    <LayoutRenderer
      slots={slots}
      content={content}
      images={images}
      showEmptySlots={showEmptySlots}
    />
  );
}
