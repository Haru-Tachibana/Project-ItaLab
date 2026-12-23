import type { ReactNode } from "react";
import { Group } from "react-konva";
import type { SceneModel } from "@/domain/scene";
import { BagPartsRenderer } from "./BagPartsRenderer";
import { PanelRenderer } from "./PanelRenderer";
import type { Viewport } from "./viewport";

interface DesignSceneProps {
  model: SceneModel;
  viewport: Viewport;
  /** Panel contents in panel millimetres. */
  children?: ReactNode;
}

/** The complete bag. Thumbnails, editor, preview and export all draw this scene. */
export function DesignScene({ model, viewport, children }: DesignSceneProps) {
  const { bag, panel, appearance, material } = model;
  return (
    <Group
      x={viewport.offsetX}
      y={viewport.offsetY}
      scaleX={viewport.pixelsPerMm}
      scaleY={viewport.pixelsPerMm}
    >
      <BagPartsRenderer parts={bag.partsBehindPanel} appearance={appearance} material={material} />
      <Group x={bag.panelOrigin.xMm} y={bag.panelOrigin.yMm}>
        <PanelRenderer panel={panel} appearance={appearance}>
          {children}
        </PanelRenderer>
      </Group>
      <BagPartsRenderer
        parts={bag.partsInFrontOfPanel}
        appearance={appearance}
        material={material}
      />
    </Group>
  );
}
