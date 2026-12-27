import type { Backdrop } from "@/domain/backdrop";
import { createRegistry } from "./registry";

export const TRANSPARENT_BACKDROP_ID = "transparent";
export const DEFAULT_BACKDROP_ID = "hearts";
export const PLAIN_BACKDROP_ID = "white";

/** What a finished bag can be shown on. */
export const backdropRegistry = createRegistry<Backdrop>("backdrop", [
  { id: DEFAULT_BACKDROP_ID, colour: "#FFEAF0", hasHearts: true },
  { id: PLAIN_BACKDROP_ID, colour: "#FFFFFF", hasHearts: false },
  { id: "butter", colour: "#FFF3D3", hasHearts: false },
  { id: "mint", colour: "#E2F4EA", hasHearts: false },
  { id: TRANSPARENT_BACKDROP_ID, colour: null, hasHearts: false },
]);
