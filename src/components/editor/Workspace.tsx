import type Konva from "konva";
import { useCallback, useMemo, useRef, type KeyboardEvent } from "react";
import { Layer, Stage } from "react-konva";
import type { ColourRole } from "@/domain/bag";
import type { PointMm } from "@/domain/geometry";
import { bagDrawingBounds } from "@/domain/scene";
import { strings } from "@/i18n";
import { ArtworkRenderer } from "@/rendering/ArtworkRenderer";
import { DesignScene } from "@/rendering/DesignScene";
import { LayoutRenderer } from "@/rendering/LayoutRenderer";
import { SelectionOutline } from "@/rendering/SelectionOutline";
import { TurnHandle } from "@/rendering/TurnHandle";
import { WORKSPACE_ZOOM, type PixelPoint } from "@/rendering/workspaceView";
import { useAssetImages } from "@/stores/assetStore";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { buttonStyles } from "../common/buttonStyles";
import { IconButton } from "../common/IconButton";
import { useItemGestures } from "../merchandise/useItemGestures";
import { HistoryButtons } from "./HistoryButtons";
import { useCanvasGestures } from "./useCanvasGestures";
import { useWorkspaceView } from "./useWorkspaceView";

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

function isDraggableNode(shape: Konva.Shape | null): boolean {
  let node: Konva.Node | null = shape;
  while (node) {
    if (node.draggable()) {
      return true;
    }
    node = node.getParent();
  }
  return false;
}

/** The whole bag on a stage that zooms and moves. Everything on it can be picked for editing. */
export function Workspace(props: WorkspaceProps) {
  const { layout, isEditingContents, className } = props;
  const { onSelectPart, onSelectItem, onSelectArtwork } = props;
  const model = useCurrentSceneModel();
  const { bag, panel } = model;
  const images = useAssetImages();
  const items = useItemGestures(layout);
  const canvasRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const area = useMemo(() => bagDrawingBounds(bag), [bag]);
  const { containerRef, ...view } = useWorkspaceView(area);
  const { viewport, box } = view;

  const isDraggableAt = (point: PixelPoint) =>
    isDraggableNode(stageRef.current?.getIntersection(point) ?? null);
  const gestures = useCanvasGestures({
    elementRef: canvasRef,
    canPan: view.isZoomedIn,
    isDraggableAt,
    onGesture: view.applyGesture,
  });

  const isArrangement = layout.mode === "custom";
  const activeItem = isEditingContents ? items.activeItem : null;
  const { whenClicked } = gestures;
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

  const handleKey = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (isArrangement && isEditingContents && items.handleKey(event)) {
      return;
    }
    if (event.key === "+" || event.key === "=") {
      view.zoomBy(WORKSPACE_ZOOM.buttonStep);
    } else if (event.key === "-") {
      view.zoomBy(1 / WORKSPACE_ZOOM.buttonStep);
    } else if (event.key === "0") {
      view.showAll();
    }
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
      isDragEnabled={!gestures.isPinching}
      onSelectSlot={selectItem}
      onDragSlot={isArrangement ? items.drag : undefined}
      onDropSlot={isArrangement ? items.drop : undefined}
    />
  );

  return (
    <div className={`relative overflow-hidden bag-backdrop stitched rounded-[2rem] ${className}`}>
      <div
        ref={canvasRef}
        role="application"
        aria-label={strings.editor.canvas}
        tabIndex={0}
        className={`absolute inset-0 rounded-[2rem] -outline-offset-3 select-none ${
          view.isZoomedIn ? "cursor-grab touch-none active:cursor-grabbing" : "touch-pan-y"
        }`}
        onKeyDown={handleKey}
        {...gestures.handlers}
      >
        <div ref={containerRef} className="absolute inset-0">
          {viewport && box && (
            <Stage ref={stageRef} width={box.width} height={box.height}>
              <Layer>
                <DesignScene
                  hasGroundShadow
                  model={model}
                  viewport={viewport}
                  onSelectPart={selectPart}
                  overlay={
                    activeItem && (
                      <>
                        <SelectionOutline slot={activeItem} />
                        {isArrangement && !gestures.isPinching && (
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
                    )
                  }
                >
                  {contents}
                </DesignScene>
              </Layer>
            </Stage>
          )}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-5 top-4 flex items-center justify-between *:pointer-events-auto">
        <HistoryButtons />
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={buttonStyles.compactOverlay}
            onClick={() =>
              view.isZoomedIn
                ? view.showAll()
                : view.showPart({ ...bag.panelOrigin, ...panel.size })
            }
          >
            {view.isZoomedIn ? strings.editor.showBag : strings.editor.showPanel}
          </button>
          <div className="flex rounded-full bg-canvas">
            <IconButton
              isCompact
              icon="minus"
              label={strings.editor.zoomOut}
              disabled={!view.isZoomedIn}
              onClick={() => view.zoomBy(1 / WORKSPACE_ZOOM.buttonStep)}
            />
            <IconButton
              isCompact
              icon="plus"
              label={strings.editor.zoomIn}
              disabled={!view.canZoomIn}
              onClick={() => view.zoomBy(WORKSPACE_ZOOM.buttonStep)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
