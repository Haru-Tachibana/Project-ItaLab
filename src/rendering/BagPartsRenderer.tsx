import { Path } from "react-konva";
import type { BagPart, ColourRole, HardwarePart, LinePart, SurfacePart } from "@/domain/bag";
import { shadeColour } from "@/domain/colour";
import type { BagAppearance } from "@/domain/design";
import type { MaterialDefinition } from "@/domain/material";
import { SurfaceShape } from "./SurfaceShape";

interface BagPartsRendererProps {
  parts: readonly BagPart[];
  appearance: BagAppearance;
  material: MaterialDefinition;
  /** Makes every coloured part clickable. Metal fittings have no colour to change. */
  onSelectPart?: (role: ColourRole) => void;
}

/** Thin lines get a wider area to click. */
const LINE_HIT_WIDTH_MM = 7;
const HARDWARE_COLOUR = "#B79A62";
const HARDWARE_EDGE_COLOUR = "#7E673B";

/** Draws bag parts in order. Everything specific to a bag comes from its configuration. */
export function BagPartsRenderer(props: BagPartsRendererProps) {
  const { parts, appearance, material, onSelectPart } = props;
  const visibleParts = parts.filter(
    (part) => !part.component || appearance.visibleComponents[part.component],
  );
  return visibleParts.map((part) => {
    const select =
      onSelectPart && part.type !== "hardware" ? () => onSelectPart(part.colourRole) : undefined;
    switch (part.type) {
      case "surface":
        return (
          <SurfacePartShape
            key={part.id}
            part={part}
            appearance={appearance}
            material={material}
            onSelect={select}
          />
        );
      case "line":
        return (
          <LinePartShape key={part.id} part={part} appearance={appearance} onSelect={select} />
        );
      case "hardware":
        return <HardwarePartShape key={part.id} part={part} />;
    }
  });
}

function SurfacePartShape({
  part,
  appearance,
  material,
  onSelect,
}: {
  part: SurfacePart;
  appearance: BagAppearance;
  material: MaterialDefinition;
  onSelect?: () => void;
}) {
  const showsPattern =
    part.patternTarget !== undefined && appearance.patternTargets.includes(part.patternTarget);
  return (
    <SurfaceShape
      pathData={part.pathData}
      colour={shadeColour(appearance.colours[part.colourRole], part.shade ?? 0)}
      material={part.usesMaterial ? material : undefined}
      pattern={showsPattern ? appearance.pattern : undefined}
      onSelect={onSelect}
    />
  );
}

function LinePartShape({
  part,
  appearance,
  onSelect,
}: {
  part: LinePart;
  appearance: BagAppearance;
  onSelect?: () => void;
}) {
  return (
    <Path
      data={part.pathData}
      stroke={shadeColour(appearance.colours[part.colourRole], part.shade ?? 0)}
      strokeWidth={part.widthMm}
      dash={part.dashMm ? [...part.dashMm] : undefined}
      hitStrokeWidth={Math.max(part.widthMm, LINE_HIT_WIDTH_MM)}
      listening={onSelect !== undefined}
      preventDefault={false}
      onClick={onSelect}
      onTap={onSelect}
    />
  );
}

function HardwarePartShape({ part }: { part: HardwarePart }) {
  const isFilled = part.finish === "fill";
  return (
    <Path
      data={part.pathData}
      fill={isFilled ? HARDWARE_COLOUR : undefined}
      stroke={isFilled ? HARDWARE_EDGE_COLOUR : HARDWARE_COLOUR}
      strokeWidth={part.widthMm}
      listening={false}
    />
  );
}
