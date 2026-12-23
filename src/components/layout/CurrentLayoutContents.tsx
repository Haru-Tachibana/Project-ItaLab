import { useAssetImages } from "@/stores/assetStore";
import { useCurrentLayout } from "@/stores/currentLayout";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { LayoutContents } from "./LayoutContents";

/** The contents of the current design's window, for use inside any scene. */
export function CurrentLayoutContents({ showEmptySlots }: { showEmptySlots?: boolean }) {
  const layout = useCurrentLayout();
  const { panel } = useCurrentSceneModel();
  const images = useAssetImages();
  return (
    <LayoutContents layout={layout} panel={panel} images={images} showEmptySlots={showEmptySlots} />
  );
}
