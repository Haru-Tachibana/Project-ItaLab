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
  name: string,
  category: MerchandiseCategory,
  widthMm: number,
  heightMm: number,
): MerchandiseDefinition {
  return {
    id,
    name,
    category,
    dimensions: { widthMm, heightMm },
    geometry: { type: "rectangle" },
    orientations: BOTH_ORIENTATIONS,
    rotation: FREE_ROTATION,
  };
}

function badge(
  id: string,
  name: string,
  widthMm: number,
  heightMm: number,
  geometry: MerchandiseGeometry,
  orientations: MerchandiseDefinition["orientations"] = BOTH_ORIENTATIONS,
): MerchandiseDefinition {
  return {
    id,
    name,
    category: "badge",
    dimensions: { widthMm, heightMm },
    geometry,
    orientations,
    rotation: FREE_ROTATION,
  };
}

function roundBadge(diameterMm: number): MerchandiseDefinition {
  return badge(
    `badge-${diameterMm}`,
    `${diameterMm}mm 吧唧`,
    diameterMm,
    diameterMm,
    { type: "ellipse" },
    ["portrait"],
  );
}

const ROUNDED: MerchandiseGeometry = {
  type: "rounded-rectangle",
  cornerRadiusMm: BADGE_CORNER_RADIUS_MM,
};

export const merchandiseRegistry = createRegistry<MerchandiseDefinition>("merchandise", [
  paperItem("small-card", "小卡", "card", 54, 86),
  paperItem("large-card", "大卡", "card", 63, 88),
  /** The reference sheets show this size without a name, so the label is provisional. */
  paperItem("long-card", "长卡", "card", 89, 164),
  paperItem("instax-wide", "富士拍立得", "polaroid", 86, 108),
  paperItem("photo-l", "L判", "photograph", 89, 127),
  paperItem("photo-2l", "2L判", "photograph", 127, 178),
  paperItem("postcard", "明信片", "postcard", 100, 148),
  paperItem("large-postcard", "大明信片", "postcard", 115, 165),
  paperItem("tarot", "常规塔罗", "tarot", 70, 120),
  paperItem("tarot-es", "ES塔罗", "tarot", 72, 129),
  roundBadge(50),
  roundBadge(56),
  roundBadge(58),
  roundBadge(65),
  roundBadge(75),
  badge("badge-oval", "椭圆吧唧", 63, 93, { type: "ellipse" }),
  badge("badge-rectangle-small", "小方形吧唧", 43, 70, ROUNDED),
  badge("badge-square", "正方形吧唧", 55, 55, ROUNDED, ["portrait"]),
  badge("badge-rectangle", "长方形吧唧", 55, 85, ROUNDED),
  badge("badge-heart", "爱心吧唧", 70, 58, { type: "heart" }, ["landscape"]),
]);
