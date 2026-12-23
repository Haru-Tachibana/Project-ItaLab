import type { MaterialDefinition } from "@/domain/material";
import { createRegistry } from "./registry";

export const materialRegistry = createRegistry<MaterialDefinition>("material", [
  {
    id: "nylon",
    name: "尼龙",
    opacity: 1,
    sheen: {
      angleDegrees: 35,
      stops: [
        { offset: 0, strength: -0.05 },
        { offset: 0.3, strength: 0.12 },
        { offset: 0.55, strength: 0 },
        { offset: 0.78, strength: 0.07 },
        { offset: 1, strength: -0.09 },
      ],
    },
    texture: "twill",
    textureOpacity: 0.22,
    edgeOpacity: 0.3,
  },
  {
    id: "leather",
    name: "皮面",
    opacity: 1,
    sheen: {
      angleDegrees: 75,
      stops: [
        { offset: 0, strength: 0.06 },
        { offset: 0.14, strength: 0.3 },
        { offset: 0.34, strength: 0.05 },
        { offset: 0.7, strength: -0.06 },
        { offset: 1, strength: -0.2 },
      ],
    },
    texture: "none",
    textureOpacity: 0,
    edgeOpacity: 0.45,
  },
  {
    id: "satin",
    name: "缎面",
    opacity: 1,
    sheen: {
      angleDegrees: 20,
      stops: [
        { offset: 0, strength: -0.12 },
        { offset: 0.16, strength: 0.34 },
        { offset: 0.3, strength: -0.06 },
        { offset: 0.52, strength: 0.26 },
        { offset: 0.68, strength: -0.12 },
        { offset: 0.86, strength: 0.3 },
        { offset: 1, strength: -0.14 },
      ],
    },
    texture: "none",
    textureOpacity: 0,
    edgeOpacity: 0.3,
  },
  {
    id: "clear-pvc",
    name: "透明PVC",
    opacity: 0.34,
    sheen: {
      angleDegrees: 35,
      stops: [
        { offset: 0, strength: 0.7 },
        { offset: 0.12, strength: 0.1 },
        { offset: 0.46, strength: 0.05 },
        { offset: 0.5, strength: 0.75 },
        { offset: 0.56, strength: 0.08 },
        { offset: 1, strength: 0.35 },
      ],
    },
    texture: "none",
    textureOpacity: 0,
    edgeOpacity: 0.65,
  },
]);
