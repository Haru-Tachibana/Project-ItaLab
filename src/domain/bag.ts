import type { InsetsMm, PointMm, SizeMm } from "./geometry";

export const COLOUR_ROLES = ["body", "ribbon", "bow", "frill", "windowBorder", "lining"] as const;
export type ColourRole = (typeof COLOUR_ROLES)[number];

/** Decorations the user can show or hide. Each is also a colour role. */
export const OPTIONAL_COMPONENTS = ["ribbon", "bow", "frill"] as const;
export type OptionalComponent = (typeof OPTIONAL_COMPONENTS)[number];

export function isOptionalComponent(role: ColourRole): role is OptionalComponent {
  return OPTIONAL_COMPONENTS.some((component) => component === role);
}

export const PATTERN_TARGETS = ["body", "lining"] as const;
export type PatternTarget = (typeof PATTERN_TARGETS)[number];

/** Shades a part relative to its colour: negative is darker, positive is lighter. */
export type ShadeAmount = number;

interface BagPartBase {
  id: string;
  /** SVG path in bag millimetres. The origin is the top-left of the bag body. */
  pathData: string;
  /** Hides the part when the user turns this component off. */
  component?: OptionalComponent;
}

/** A filled area that takes the bag material and, where targeted, the pattern. */
export interface SurfacePart extends BagPartBase {
  type: "surface";
  colourRole: ColourRole;
  usesMaterial: boolean;
  shade?: ShadeAmount;
  patternTarget?: PatternTarget;
}

/** A stroked line such as stitching, a seam or a lace. */
export interface LinePart extends BagPartBase {
  type: "line";
  colourRole: ColourRole;
  widthMm: number;
  shade?: ShadeAmount;
  dashMm?: readonly number[];
}

/** Metal fittings, which keep their own colour. */
export interface HardwarePart extends BagPartBase {
  type: "hardware";
  finish: "stroke" | "fill";
  widthMm: number;
}

export type BagPart = SurfacePart | LinePart | HardwarePart;

export interface BagDefinition {
  id: string;
  model: string;
  size: "S" | "L";
  name: string;
  description: string;
  outerSize: SizeMm;
  /** False when the outer size was estimated from a photograph. */
  outerSizeVerified: boolean;
  panelId: string;
  panelOrigin: PointMm;
  /** Room to draw around the body, for the strap and bows. */
  drawingMargin: InsetsMm;
  partsBehindPanel: readonly BagPart[];
  partsInFrontOfPanel: readonly BagPart[];
  colourRoles: readonly ColourRole[];
  optionalComponents: readonly OptionalComponent[];
  defaultAppearanceId: string;
}
