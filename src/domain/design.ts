import { z } from "zod";
import { COLOUR_ROLES, OPTIONAL_COMPONENTS, PATTERN_TARGETS, type ColourRole } from "./bag";
import { PATTERN_LIMITS, PATTERN_TYPES } from "./pattern";

export const DESIGN_SCHEMA_VERSION = 3;

const hexColourSchema = z.string().regex(/^#[0-9A-F]{6}$/);

function limitedNumber(limits: { min: number; max: number }) {
  return z.number().min(limits.min).max(limits.max);
}

export const patternSettingsSchema = z.object({
  type: z.enum(PATTERN_TYPES),
  colour: hexColourSchema,
  sizeMm: limitedNumber(PATTERN_LIMITS.sizeMm),
  density: limitedNumber(PATTERN_LIMITS.density),
});

export const bagAppearanceSchema = z.object({
  materialId: z.string(),
  /** Null stands for the colour of the body. */
  colours: z.object({
    body: hexColourSchema,
    ribbon: hexColourSchema.nullable(),
    bow: hexColourSchema.nullable(),
    windowBorder: hexColourSchema.nullable(),
    lining: hexColourSchema.nullable(),
  }),
  visibleComponents: z.record(z.enum(OPTIONAL_COMPONENTS), z.boolean()),
  pattern: patternSettingsSchema,
  patternTargets: z.array(z.enum(PATTERN_TARGETS)),
});

/** The cropped picture in one slot of a predefined layout. The slot supplies the definition. */
export const slotContentSchema = z.object({
  assetId: z.string(),
});

export const predefinedArrangementSchema = z.object({
  templateId: z.string().nullable(),
  /** Kept per template, so trying another layout never discards assigned images. */
  contentByTemplate: z.record(z.string(), z.record(z.string(), slotContentSchema)),
});

export const merchandiseInstanceSchema = z.object({
  id: z.string(),
  definitionId: z.string(),
  assetId: z.string().nullable(),
  orientation: z.enum(["portrait", "landscape"]),
  rotationDegrees: z.number(),
  position: z.object({ xMm: z.number(), yMm: z.number() }),
  zIndex: z.number().int(),
});

export const fullPanelArtworkSchema = z.object({
  assetId: z.string(),
  fitMode: z.enum(["cover", "contain", "stretch"]),
  rotationDegrees: z.number(),
});

export const LAYOUT_MODES = ["predefined", "custom", "full-panel"] as const;

/** All three modes are stored side by side, so switching mode never destroys work. */
export const layoutConfigurationSchema = z.object({
  mode: z.enum(LAYOUT_MODES),
  predefinedByPanel: z.record(z.string(), predefinedArrangementSchema),
  customByPanel: z.record(z.string(), z.array(merchandiseInstanceSchema)),
  fullPanel: fullPanelArtworkSchema.nullable(),
});

export const designSchema = z.object({
  id: z.string(),
  /** Empty until the user names it. The interface then shows a label in its own language. */
  name: z.string(),
  bagId: z.string(),
  /** Every picture added to this design, whether or not a slot shows it. */
  assetIds: z.array(z.string()),
  appearance: bagAppearanceSchema,
  layout: layoutConfigurationSchema,
  createdAt: z.number(),
  updatedAt: z.number(),
  schemaVersion: z.literal(DESIGN_SCHEMA_VERSION),
});

export type BagAppearance = z.infer<typeof bagAppearanceSchema>;
export type SlotContent = z.infer<typeof slotContentSchema>;
export type PredefinedArrangement = z.infer<typeof predefinedArrangementSchema>;
export type MerchandiseInstance = z.infer<typeof merchandiseInstanceSchema>;
export type FullPanelArtwork = z.infer<typeof fullPanelArtworkSchema>;
export type LayoutConfiguration = z.infer<typeof layoutConfigurationSchema>;
export type LayoutMode = LayoutConfiguration["mode"];
export type Design = z.infer<typeof designSchema>;

/** The colour a part is drawn in. */
export function colourOf({ colours }: BagAppearance, role: ColourRole): string {
  return colours[role] ?? colours.body;
}

export function createDesign(input: {
  id: string;
  name: string;
  bagId: string;
  appearance: BagAppearance;
  now: number;
}): Design {
  return {
    id: input.id,
    name: input.name,
    bagId: input.bagId,
    assetIds: [],
    appearance: input.appearance,
    layout: { mode: "predefined", predefinedByPanel: {}, customByPanel: {}, fullPanel: null },
    createdAt: input.now,
    updatedAt: input.now,
    schemaVersion: DESIGN_SCHEMA_VERSION,
  };
}

/** An independent copy that shares its pictures with the original. */
export function duplicateDesign(
  design: Design,
  copy: { id: string; name: string; now: number },
): Design {
  return { ...design, id: copy.id, name: copy.name, createdAt: copy.now, updatedAt: copy.now };
}

/** Compares by value, because a design restored from storage never shares objects with config. */
export function isSameAppearance(first: BagAppearance, second: BagAppearance): boolean {
  if (first === second) {
    return true;
  }
  const pattern = first.pattern;
  return (
    first.materialId === second.materialId &&
    COLOUR_ROLES.every((role) => first.colours[role] === second.colours[role]) &&
    OPTIONAL_COMPONENTS.every(
      (component) => first.visibleComponents[component] === second.visibleComponents[component],
    ) &&
    pattern.type === second.pattern.type &&
    pattern.colour === second.pattern.colour &&
    pattern.sizeMm === second.pattern.sizeMm &&
    pattern.density === second.pattern.density &&
    PATTERN_TARGETS.every(
      (target) => first.patternTargets.includes(target) === second.patternTargets.includes(target),
    )
  );
}
