import { Path } from "react-konva";
import type { BagPart, ColourRole, HardwarePart, LinePart, SurfacePart } from "@/domain/bag";
import { shadeColour } from "@/domain/colour";
import { colourOf, type BagAppearance } from "@/domain/design";
import type { MaterialDefinition } from "@/domain/material";
import { RibbonShape } from "./RibbonShape";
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

const METAL_COLOURS: Record<HardwarePart["metal"], { base: string; edge: string; light: string }> =
  {
    gold: { base: "#C6A45F", edge: "#7E673B", light: "#F6E6BC" },
    silver: { base: "#B4B6BE", edge: "#6C6E77", light: "#FAFBFD" },
  };
/** Wires get a dark rim and a bright middle, which makes them look round. */
const WIRE_RIM_MM = 0.7;
const WIRE_LIGHT_RATIO = 0.3;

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
      case "ribbon":
        return (
          <RibbonShape
            key={part.id}
            part={part}
            colour={colourOf(appearance, part.colourRole)}
            onSelect={select}
          />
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
      colour={shadeColour(colourOf(appearance, part.colourRole), part.shade ?? 0)}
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
      stroke={shadeColour(colourOf(appearance, part.colourRole), part.shade ?? 0)}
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
  const { pathData, widthMm } = part;
  const { base, edge, light } = METAL_COLOURS[part.metal];
  if (part.finish === "fill") {
    return (
      <Path data={pathData} fill={base} stroke={edge} strokeWidth={widthMm} listening={false} />
    );
  }
  const layers = [
    { colour: edge, width: widthMm + WIRE_RIM_MM },
    { colour: base, width: widthMm },
    { colour: light, width: widthMm * WIRE_LIGHT_RATIO },
  ];
  return layers.map(({ colour, width }) => (
    <Path key={colour} data={pathData} stroke={colour} strokeWidth={width} listening={false} />
  ));
}
