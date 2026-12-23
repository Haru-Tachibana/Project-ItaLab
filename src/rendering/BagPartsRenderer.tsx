import { Path } from "react-konva";
import type { BagPart, HardwarePart, LinePart, SurfacePart } from "@/domain/bag";
import { shadeColour } from "@/domain/colour";
import type { BagAppearance } from "@/domain/design";
import type { MaterialDefinition } from "@/domain/material";
import { SurfaceShape } from "./SurfaceShape";

interface BagPartsRendererProps {
  parts: readonly BagPart[];
  appearance: BagAppearance;
  material: MaterialDefinition;
}

const HARDWARE_COLOUR = "#B79A62";
const HARDWARE_EDGE_COLOUR = "#7E673B";

/** Draws bag parts in order. Everything specific to a bag comes from its configuration. */
export function BagPartsRenderer({ parts, appearance, material }: BagPartsRendererProps) {
  const visibleParts = parts.filter(
    (part) => !part.component || appearance.visibleComponents[part.component],
  );
  return visibleParts.map((part) => {
    switch (part.type) {
      case "surface":
        return (
          <SurfacePartShape key={part.id} part={part} appearance={appearance} material={material} />
        );
      case "line":
        return <LinePartShape key={part.id} part={part} appearance={appearance} />;
      case "hardware":
        return <HardwarePartShape key={part.id} part={part} />;
    }
  });
}

function SurfacePartShape({
  part,
  appearance,
  material,
}: {
  part: SurfacePart;
  appearance: BagAppearance;
  material: MaterialDefinition;
}) {
  const showsPattern =
    part.patternTarget !== undefined && appearance.patternTargets.includes(part.patternTarget);
  return (
    <SurfaceShape
      pathData={part.pathData}
      colour={shadeColour(appearance.colours[part.colourRole], part.shade ?? 0)}
      material={part.usesMaterial ? material : undefined}
      pattern={showsPattern ? appearance.pattern : undefined}
    />
  );
}

function LinePartShape({ part, appearance }: { part: LinePart; appearance: BagAppearance }) {
  return (
    <Path
      data={part.pathData}
      stroke={shadeColour(appearance.colours[part.colourRole], part.shade ?? 0)}
      strokeWidth={part.widthMm}
      dash={part.dashMm ? [...part.dashMm] : undefined}
      listening={false}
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
