import type { ReactNode } from "react";
import { Group } from "react-konva";
import type { ColourRole } from "@/domain/bag";
import type { SceneModel } from "@/domain/scene";
import { BagPartsRenderer } from "./BagPartsRenderer";
import { GroundShadow } from "./GroundShadow";
import { PanelRenderer } from "./PanelRenderer";
import type { Viewport } from "./viewport";

interface DesignSceneProps {
  model: SceneModel;
  viewport: Viewport;
  hasGroundShadow?: boolean;
  /** Panel contents in panel millimetres. */
  children?: ReactNode;
  /** Drawn above everything in panel millimetres, and not cut off at the window. */
  overlay?: ReactNode;
  onSelectPart?: (role: ColourRole) => void;
}

/** The complete bag. Thumbnails, editor, preview and export all draw this scene. */
export function DesignScene({
  model,
  viewport,
  hasGroundShadow = false,
  children,
  overlay,
  onSelectPart,
}: DesignSceneProps) {
  const { bag, panel, appearance, material } = model;
  return (
    <Group
      x={viewport.offsetX}
      y={viewport.offsetY}
      scaleX={viewport.pixelsPerMm}
      scaleY={viewport.pixelsPerMm}
    >
      {hasGroundShadow && <GroundShadow bag={bag} />}
      <BagPartsRenderer
        parts={bag.partsBehindPanel}
        appearance={appearance}
        material={material}
        onSelectPart={onSelectPart}
      />
      <Group x={bag.panelOrigin.xMm} y={bag.panelOrigin.yMm}>
        <PanelRenderer
          panel={panel}
          appearance={appearance}
          onSelectLining={onSelectPart && (() => onSelectPart("lining"))}
        >
          {children}
        </PanelRenderer>
      </Group>
      <BagPartsRenderer
        parts={bag.partsInFrontOfPanel}
        appearance={appearance}
        material={material}
        onSelectPart={onSelectPart}
      />
      {overlay && (
        <Group x={bag.panelOrigin.xMm} y={bag.panelOrigin.yMm}>
          {overlay}
        </Group>
      )}
    </Group>
  );
}
