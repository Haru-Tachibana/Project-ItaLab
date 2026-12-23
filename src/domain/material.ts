export interface SheenStop {
  offset: number;
  /** Positive lightens the surface, negative darkens it. Range -1 to 1. */
  strength: number;
}

export type MaterialTexture = "none" | "pebble" | "twill";

export interface MaterialDefinition {
  id: string;
  name: string;
  opacity: number;
  sheen: { angleDegrees: number; stops: readonly SheenStop[] };
  texture: MaterialTexture;
  textureOpacity: number;
  edgeOpacity: number;
}
