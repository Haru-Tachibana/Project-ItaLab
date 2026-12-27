import type {
  MerchandiseCategory,
  MerchandiseDefinition,
  MerchandiseGeometry,
} from "@/domain/merchandise";
import { createRegistry } from "./registry";

const BOTH_ORIENTATIONS = ["portrait", "landscape"] as const;
const FREE_ROTATION = { enabled: true, defaultDegrees: 0 };
const BADGE_CORNER_RADIUS_MM = 8;

function paperItem(
  id: string,
  category: MerchandiseCategory,
  widthMm: number,
  heightMm: number,
): MerchandiseDefinition {
  return {
    id,
    category,
    dimensions: { widthMm, heightMm },
    geometry: { type: "rectangle" },
    orientations: BOTH_ORIENTATIONS,
    rotation: FREE_ROTATION,
  };
}

function badge(
  id: string,
  widthMm: number,
  heightMm: number,
  geometry: MerchandiseGeometry,
  orientations: MerchandiseDefinition["orientations"] = BOTH_ORIENTATIONS,
): MerchandiseDefinition {
  return {
    id,
    category: "badge",
    dimensions: { widthMm, heightMm },
    geometry,
    orientations,
    rotation: FREE_ROTATION,
  };
}

function roundBadge(diameterMm: number): MerchandiseDefinition {
  return badge(`badge-${diameterMm}`, diameterMm, diameterMm, { type: "ellipse" }, ["portrait"]);
}

const ROUNDED: MerchandiseGeometry = {
  type: "rounded-rectangle",
  cornerRadiusMm: BADGE_CORNER_RADIUS_MM,
};

export const merchandiseRegistry = createRegistry<MerchandiseDefinition>("merchandise", [
  paperItem("small-card", "card", 54, 86),
  /** The size of Pashakore cards: 63 x 89 mm on the maker's pages. */
  paperItem("large-card", "polaroid", 63, 89),
  /** The reference sheets show this size without a name, so its names are provisional. */
  paperItem("long-card", "card", 89, 164),
  paperItem("instax-wide", "polaroid", 86, 108),
  paperItem("photo-l", "photograph", 89, 127),
  paperItem("photo-2l", "photograph", 127, 178),
  paperItem("postcard", "postcard", 100, 148),
  paperItem("large-postcard", "postcard", 115, 165),
  paperItem("tarot", "tarot", 70, 120),
  paperItem("tarot-es", "tarot", 72, 129),
  roundBadge(50),
  roundBadge(56),
  roundBadge(58),
  roundBadge(65),
  roundBadge(75),
  badge("badge-oval", 63, 93, { type: "ellipse" }),
  badge("badge-rectangle-small", 43, 70, ROUNDED),
  badge("badge-square", 55, 55, ROUNDED, ["portrait"]),
  badge("badge-rectangle", 55, 85, ROUNDED),
  badge("badge-heart", 70, 58, { type: "heart" }, ["landscape"]),
]);
