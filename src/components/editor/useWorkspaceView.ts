import { useState } from "react";
import type { RectMm } from "@/domain/geometry";
import {
  moveView,
  viewOfPart,
  viewportOf,
  WORKSPACE_ZOOM,
  wholeDrawing,
  type ViewGesture,
  type WorkspaceView,
} from "@/rendering/workspaceView";
import { useElementSize } from "../common/useElementSize";

const PADDING_PX = 20;

/** Zoom and position of the workspace. This belongs to the screen, not to the design. */
export function useWorkspaceView(area: RectMm) {
  const [containerRef, box] = useElementSize<HTMLDivElement>();
  // Null shows the whole drawing, whatever the size of the screen.
  const [view, setView] = useState<WorkspaceView | null>(null);
  const frame = box && { area, box, paddingPx: PADDING_PX };
  const zoom = view?.zoom ?? WORKSPACE_ZOOM.min;

  const applyGesture = (gesture: ViewGesture) => {
    if (frame) {
      setView((current) => moveView(current ?? wholeDrawing(frame), frame, gesture));
    }
  };

  return {
    containerRef,
    box,
    viewport: frame && viewportOf(view ?? wholeDrawing(frame), frame),
    isZoomedIn: zoom > WORKSPACE_ZOOM.min,
    canZoomIn: zoom < WORKSPACE_ZOOM.max,
    applyGesture,
    zoomBy: (scaleBy: number) => {
      if (frame) {
        const middle = { x: frame.box.width / 2, y: frame.box.height / 2 };
        applyGesture({ from: middle, to: middle, scaleBy });
      }
    },
    showAll: () => setView(null),
    showPart: (part: RectMm) => {
      if (frame) {
        setView(viewOfPart(part, frame));
      }
    },
  };
}
