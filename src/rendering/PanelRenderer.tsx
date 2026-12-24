import type Konva from "konva";
import { useMemo, type ReactNode } from "react";
import { Group, Shape } from "react-konva";
import { colourOf, type BagAppearance } from "@/domain/design";
import type { DisplayPanelDefinition } from "@/domain/panel";
import { panelPath } from "@/domain/shapes";
import { LINING_FABRIC } from "./liningFabric";
import { SurfaceShape } from "./SurfaceShape";

interface PanelRendererProps {
  panel: DisplayPanelDefinition;
  appearance: BagAppearance;
  /** The clear film adds reflections. Close-up editing views leave it out. */
  showFilm?: boolean;
  /** Makes the lining clickable wherever nothing covers it. */
  onSelectLining?: () => void;
  /** Panel contents, positioned in panel millimetres and clipped to the window. */
  children?: ReactNode;
}

/** Draws the display window: lining, contents, then the clear film on top. */
export function PanelRenderer({
  panel,
  appearance,
  showFilm = true,
  onSelectLining,
  children,
}: PanelRendererProps) {
  const pathData = panelPath(panel.shape, panel.size);
  const path = useMemo(() => new Path2D(pathData), [pathData]);
  const showsPattern = appearance.patternTargets.includes("lining");

  return (
    <Group clipFunc={() => [path]}>
      <SurfaceShape
        pathData={pathData}
        colour={colourOf(appearance, "lining")}
        material={LINING_FABRIC}
        pattern={showsPattern ? appearance.pattern : undefined}
        onSelect={onSelectLining}
      />
      {children}
      {showFilm && (
        <Shape
          listening={false}
          sceneFunc={(context) => paintFilm(context, panel.size.widthMm, panel.size.heightMm)}
        />
      )}
    </Group>
  );
}

/** Two soft diagonal reflections and a shadow along the top edge. */
function paintFilm(konvaContext: Konva.Context, width: number, height: number): void {
  const context = konvaContext._context;
  context.save();
  const reflection = context.createLinearGradient(0, 0, width, height);
  reflection.addColorStop(0.1, "rgba(255, 255, 255, 0)");
  reflection.addColorStop(0.18, "rgba(255, 255, 255, 0.16)");
  reflection.addColorStop(0.27, "rgba(255, 255, 255, 0.03)");
  reflection.addColorStop(0.3, "rgba(255, 255, 255, 0.1)");
  reflection.addColorStop(0.36, "rgba(255, 255, 255, 0)");
  context.fillStyle = reflection;
  context.fillRect(0, 0, width, height);

  const shadowDepthMm = 12;
  const shadow = context.createLinearGradient(0, 0, 0, shadowDepthMm);
  shadow.addColorStop(0, "rgba(0, 0, 0, 0.2)");
  shadow.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = shadow;
  context.fillRect(0, 0, width, shadowDepthMm);
  context.restore();
}
