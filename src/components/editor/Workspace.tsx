import { useCallback } from "react";
import type { ColourRole } from "@/domain/bag";
import type { PointMm } from "@/domain/geometry";
import { useStrings } from "@/i18n";
import { ArtworkRenderer } from "@/rendering/ArtworkRenderer";
import { DesignScene } from "@/rendering/DesignScene";
import { LayoutRenderer } from "@/rendering/LayoutRenderer";
import { SelectionOutline } from "@/rendering/SelectionOutline";
import { TurnHandle } from "@/rendering/TurnHandle";
import { useAssetImages } from "@/stores/assetStore";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { useItemGestures } from "../merchandise/useItemGestures";
import { HistoryButtons } from "./HistoryButtons";
import { useZoomableStage } from "./useZoomableStage";
import { ZoomableStage } from "./ZoomableStage";

interface WorkspaceProps {
  layout: CurrentLayout;
  /** Marks the current item, and lets it be turned and nudged. */
  isEditingContents: boolean;
  onSelectPart: (role: ColourRole) => void;
  onSelectItem: (itemId: string) => void;
  onSelectArtwork: () => void;
  className: string;
}

/** A turning handle closer to the edge than this is hard to grab. */
const HANDLE_MARGIN_PX = 14;

/** The whole bag on a stage that zooms and moves. Everything on it can be picked for editing. */
export function Workspace(props: WorkspaceProps) {
  const strings = useStrings();
  const { layout, isEditingContents, className } = props;
  const { onSelectPart, onSelectItem, onSelectArtwork } = props;
  const model = useCurrentSceneModel();
  const { bag, panel } = model;
  const images = useAssetImages();
  const items = useItemGestures(layout);
  const stage = useZoomableStage(model);
  const { viewport, box } = stage.view;
  const { isPinching, whenClicked } = stage.gestures;

  const isArrangement = layout.mode === "custom";
  const activeItem = isEditingContents ? items.activeItem : null;
  const selectItem = useCallback(
    (itemId: string) => whenClicked(() => onSelectItem(itemId)),
    [whenClicked, onSelectItem],
  );
  const selectPart = (role: ColourRole) =>
    whenClicked(() => {
      const isArtwork = role === "lining" && layout.artwork !== null;
      if (isArtwork) {
        onSelectArtwork();
      } else {
        onSelectPart(role);
      }
    });

  const isInView = ({ xMm, yMm }: PointMm): boolean => {
    if (!viewport || !box) {
      return false;
    }
    const x = viewport.offsetX + (bag.panelOrigin.xMm + xMm) * viewport.pixelsPerMm;
    const y = viewport.offsetY + (bag.panelOrigin.yMm + yMm) * viewport.pixelsPerMm;
    return (
      x >= HANDLE_MARGIN_PX &&
      y >= HANDLE_MARGIN_PX &&
      x <= box.width - HANDLE_MARGIN_PX &&
      y <= box.height - HANDLE_MARGIN_PX
    );
  };

  const contents = layout.artwork ? (
    <ArtworkRenderer
      artwork={layout.artwork}
      image={images[layout.artwork.assetId]}
      panel={panel.size}
    />
  ) : (
    <LayoutRenderer
      slots={items.shownSlots}
      content={layout.content}
      images={images}
      showEmptySlots
      isDragEnabled={!isPinching}
      onSelectSlot={selectItem}
      onDragSlot={isArrangement ? items.drag : undefined}
      onDropSlot={isArrangement ? items.drop : undefined}
    />
  );
  const overlay = viewport && activeItem && (
    <>
      <SelectionOutline slot={activeItem} />
      {isArrangement && !isPinching && (
        <TurnHandle
          key={activeItem.id}
          slot={activeItem}
          pixelsPerMm={viewport.pixelsPerMm}
          isInView={isInView}
          onTurn={items.turn}
          onTurnEnd={items.endTurn}
        />
      )}
    </>
  );

  return (
    <ZoomableStage
      stage={stage}
      label={strings.editor.canvas}
      className={`bag-backdrop stitched ${className}`}
      controls={<HistoryButtons />}
      onKey={(event) => isArrangement && isEditingContents && items.handleKey(event)}
    >
      {viewport && (
        <DesignScene
          hasGroundShadow
          model={model}
          viewport={viewport}
          onSelectPart={selectPart}
          overlay={overlay}
        >
          {contents}
        </DesignScene>
      )}
    </ZoomableStage>
  );
}
