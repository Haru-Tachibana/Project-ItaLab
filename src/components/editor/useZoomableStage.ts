import type Konva from "konva";
import { useMemo, useRef } from "react";
import { bagDrawingBounds, type SceneModel } from "@/domain/scene";
import type { PixelPoint } from "@/rendering/workspaceView";
import { useCanvasGestures } from "./useCanvasGestures";
import { useWorkspaceView } from "./useWorkspaceView";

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

/** Everything a ZoomableStage needs to show one bag, close up or whole. */
export function useZoomableStage({ bag, panel }: SceneModel) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const area = useMemo(() => bagDrawingBounds(bag), [bag]);
  const { containerRef, ...view } = useWorkspaceView(area);
  const gestures = useCanvasGestures({
    elementRef: canvasRef,
    canPan: view.isZoomedIn,
    isDraggableAt: (point: PixelPoint) =>
      isDraggableNode(stageRef.current?.getIntersection(point) ?? null),
    onGesture: view.applyGesture,
  });
  return {
    refs: { canvasRef, stageRef, containerRef },
    view,
    gestures,
    panelArea: { ...bag.panelOrigin, ...panel.size },
  };
}

export type ZoomableStageState = ReturnType<typeof useZoomableStage>;
