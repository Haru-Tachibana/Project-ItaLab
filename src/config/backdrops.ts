import type { Backdrop } from "@/domain/backdrop";
import { createRegistry } from "./registry";

export const TRANSPARENT_BACKDROP_ID = "transparent";
export const DEFAULT_BACKDROP_ID = "hearts";
export const PLAIN_BACKDROP_ID = "white";

/** What a finished bag can be shown on. */
export const backdropRegistry = createRegistry<Backdrop>("backdrop", [
  { id: DEFAULT_BACKDROP_ID, name: "爱心", colour: "#FFEAF0", hasHearts: true },
  { id: PLAIN_BACKDROP_ID, name: "白色", colour: "#FFFFFF", hasHearts: false },
  { id: "butter", name: "奶黄", colour: "#FFF3D3", hasHearts: false },
  { id: "mint", name: "薄荷", colour: "#E2F4EA", hasHearts: false },
  { id: TRANSPARENT_BACKDROP_ID, name: "透明", colour: null, hasHearts: false },
]);
