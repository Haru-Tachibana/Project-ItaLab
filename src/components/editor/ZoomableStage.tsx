import type { KeyboardEvent, ReactNode } from "react";
import { Layer, Stage } from "react-konva";
import { useStrings } from "@/i18n";
import { WORKSPACE_ZOOM } from "@/rendering/workspaceView";
import { buttonStyles } from "../common/buttonStyles";
import { IconButton } from "../common/IconButton";
import type { ZoomableStageState } from "./useZoomableStage";

interface ZoomableStageProps {
  stage: ZoomableStageState;
  label: string;
  className: string;
  /** Controls in the top left corner. */
  controls?: ReactNode;
  /** Sees each key first. Returns true when it used the key. */
  onKey?: (event: KeyboardEvent) => boolean;
  /** Drawn on the canvas once its size is known. */
  children: ReactNode;
}

/** A canvas that zooms and moves by touch, mouse, keyboard and buttons. */
export function ZoomableStage(props: ZoomableStageProps) {
  const strings = useStrings();
  const { stage, label, className, controls, onKey, children } = props;
  const { refs, view, gestures, panelArea } = stage;
  const { canvasRef, stageRef, containerRef } = refs;

  const handleKey = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || onKey?.(event)) {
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

  return (
    <div className={`relative overflow-hidden rounded-[2rem] ${className}`}>
      <div
        ref={canvasRef}
        role="application"
        aria-label={label}
        tabIndex={0}
        className={`absolute inset-0 rounded-[2rem] -outline-offset-3 select-none ${
          view.isZoomedIn ? "cursor-grab touch-none active:cursor-grabbing" : "touch-pan-y"
        }`}
        onKeyDown={handleKey}
        {...gestures.handlers}
      >
        <div ref={containerRef} className="absolute inset-0">
          {view.box && (
            <Stage ref={stageRef} width={view.box.width} height={view.box.height}>
              <Layer>{children}</Layer>
            </Stage>
          )}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-5 top-4 flex items-center justify-between *:pointer-events-auto">
        {controls}
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            className={buttonStyles.compactOverlay}
            onClick={() => (view.isZoomedIn ? view.showAll() : view.showPart(panelArea))}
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
