import type { MaterialDefinition } from "@/domain/material";

/** The mesh behind the window. It is a little darker than the bag because it lies inside it. */
export const LINING_FABRIC: MaterialDefinition = {
  id: "lining-mesh",
  name: "lining-mesh",
  opacity: 1,
  sheen: {
    angleDegrees: 90,
    stops: [
      { offset: 0, strength: -0.12 },
      { offset: 1, strength: -0.06 },
    ],
  },
  texture: "mesh",
  textureOpacity: 0.1,
  edgeOpacity: 0.25,
};
