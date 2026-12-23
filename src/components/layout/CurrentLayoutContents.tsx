import { LayoutRenderer } from "@/rendering/LayoutRenderer";
import { useAssetImages } from "@/stores/assetStore";
import { useCurrentLayout } from "@/stores/currentLayout";

/** The current design's merchandise, for use inside any scene. */
export function CurrentLayoutContents({ showEmptySlots }: { showEmptySlots: boolean }) {
  const { slots, content } = useCurrentLayout();
  const images = useAssetImages();
  return (
    <LayoutRenderer
      slots={slots}
      content={content}
      images={images}
      showEmptySlots={showEmptySlots}
    />
  );
}
