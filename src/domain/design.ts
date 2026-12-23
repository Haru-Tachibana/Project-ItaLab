import { z } from "zod";
import { COLOUR_ROLES, OPTIONAL_COMPONENTS, PATTERN_TARGETS } from "./bag";
import { PATTERN_LIMITS, PATTERN_TYPES } from "./pattern";

export const DESIGN_SCHEMA_VERSION = 1;

const hexColourSchema = z.string().regex(/^#[0-9A-F]{6}$/);

function limitedNumber(limits: { min: number; max: number }) {
  return z.number().min(limits.min).max(limits.max);
}

/** Crop as a normalised centre and zoom, so it stays valid when the target shape changes. */
export const cropSettingsSchema = z.object({
  centreX: z.number().min(0).max(1),
  centreY: z.number().min(0).max(1),
  zoom: z.number().min(1),
});

export const patternSettingsSchema = z.object({
  type: z.enum(PATTERN_TYPES),
  colour: hexColourSchema,
  sizeMm: limitedNumber(PATTERN_LIMITS.sizeMm),
  density: limitedNumber(PATTERN_LIMITS.density),
});

export const bagAppearanceSchema = z.object({
  materialId: z.string(),
  colours: z.record(z.enum(COLOUR_ROLES), hexColourSchema),
  visibleComponents: z.record(z.enum(OPTIONAL_COMPONENTS), z.boolean()),
  pattern: patternSettingsSchema,
  patternTargets: z.array(z.enum(PATTERN_TARGETS)),
});

/** What the user put in one slot of a predefined layout. The slot supplies the definition. */
export const slotContentSchema = z.object({
  assetId: z.string(),
  crop: cropSettingsSchema,
  /** Clockwise quarter turns of the picture within its slot. */
  quarterTurns: z.number().int().min(0).max(3),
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
  crop: cropSettingsSchema,
  orientation: z.enum(["portrait", "landscape"]),
  rotationDegrees: z.number(),
  position: z.object({ xMm: z.number(), yMm: z.number() }),
  zIndex: z.number().int(),
});

export const fullPanelArtworkSchema = z.object({
  assetId: z.string(),
  crop: cropSettingsSchema,
  fitMode: z.enum(["cover", "contain", "stretch"]),
  rotationDegrees: z.number(),
});

/** All three modes are stored side by side, so switching mode never destroys work. */
export const layoutConfigurationSchema = z.object({
  mode: z.enum(["predefined", "custom", "full-panel"]),
  predefinedByPanel: z.record(z.string(), predefinedArrangementSchema),
  customByPanel: z.record(z.string(), z.array(merchandiseInstanceSchema)),
  fullPanel: fullPanelArtworkSchema.nullable(),
});

export const designSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  bagId: z.string(),
  /** Every picture added to this design, whether or not a slot shows it. */
  assetIds: z.array(z.string()),
  appearance: bagAppearanceSchema,
  layout: layoutConfigurationSchema,
  createdAt: z.number(),
  updatedAt: z.number(),
  schemaVersion: z.literal(DESIGN_SCHEMA_VERSION),
});

export type CropSettings = z.infer<typeof cropSettingsSchema>;
export type BagAppearance = z.infer<typeof bagAppearanceSchema>;
export type SlotContent = z.infer<typeof slotContentSchema>;
export type PredefinedArrangement = z.infer<typeof predefinedArrangementSchema>;
export type MerchandiseInstance = z.infer<typeof merchandiseInstanceSchema>;
export type FullPanelArtwork = z.infer<typeof fullPanelArtworkSchema>;
export type LayoutConfiguration = z.infer<typeof layoutConfigurationSchema>;
export type LayoutMode = LayoutConfiguration["mode"];
export type Design = z.infer<typeof designSchema>;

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
