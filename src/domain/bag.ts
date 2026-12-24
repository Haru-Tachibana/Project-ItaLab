import type { InsetsMm, PointMm, SizeMm } from "./geometry";
import type { SheenStop } from "./material";

export const COLOUR_ROLES = ["body", "ribbon", "bow", "windowBorder", "lining"] as const;
export type ColourRole = (typeof COLOUR_ROLES)[number];
/** Parts that share the colour of the body until they get one of their own. */
export type AccentRole = Exclude<ColourRole, "body">;

/** Decorations the user can show or hide. Each is also a colour role. */
export const OPTIONAL_COMPONENTS = ["ribbon", "bow"] as const;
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

/**
 * A piece of satin ribbon. Light and shadow set it apart from the bag, even in the same colour,
 * so it is not affected by the bag's material.
 */
export interface RibbonPart extends BagPartBase {
  type: "ribbon";
  colourRole: ColourRole;
  /** From 0 to -1. Ribbon lying underneath gets less light. */
  shade?: ShadeAmount;
  /** How light falls along the piece, from one point to another. */
  sheen: { from: PointMm; to: PointMm; stops: readonly SheenStop[] };
  /** False for folds, which lie within another piece. */
  castsShadow: boolean;
}

/** Metal fittings, which keep their own colour. */
export interface HardwarePart extends BagPartBase {
  type: "hardware";
  metal: "gold" | "silver";
  finish: "stroke" | "fill";
  widthMm: number;
}

export type BagPart = SurfacePart | LinePart | RibbonPart | HardwarePart;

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
