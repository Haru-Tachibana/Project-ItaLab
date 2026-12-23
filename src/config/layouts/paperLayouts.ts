import type { LayoutTemplate } from "@/domain/layout";
import { at, landscape, layoutsFor, portrait, repeat } from "./builders";

/** Sixteen paper layouts per bag, following the four paper reference sheets. */

const ribbonS = layoutsFor("ribbon-s-panel");
const ribbonL = layoutsFor("ribbon-l-panel");
const largeWindowS = layoutsFor("large-window-s-panel");
const largeWindowL = layoutsFor("large-window-l-panel");

const RIBBON_S_LAYOUTS: LayoutTemplate[] = [
  ribbonS.grid(portrait("small-card"), "小卡", 4, 2),
  ribbonS.grid(landscape("small-card"), "小卡", 3, 3),
  ribbonS.grid(portrait("large-card"), "大卡", 4, 2),
  ribbonS.grid(landscape("large-card"), "大卡", 3, 3),
  ribbonS.grid(landscape("instax-wide"), "富士拍立得", 2, 2),
  ribbonS.grid(portrait("photo-l"), "L判", 3, 1),
  ribbonS.grid(landscape("photo-l"), "L判", 2, 2),
  ribbonS.grid(portrait("photo-2l"), "2L判", 2, 1),
  ribbonS.grid(portrait("postcard"), "明信片", 3, 1),
  ribbonS.grid(portrait("large-postcard"), "大明信片", 2, 1),
  ribbonS.grid(portrait("tarot"), "常规塔罗", 4, 1),
  ribbonS.grid(portrait("tarot-es"), "ES塔罗", 3, 1),
  ribbonS.grid(portrait("long-card"), "长卡", 3, 1),
  ribbonS.rows("mixed-instax-cards", "拍立得与卡片混排", [
    repeat(portrait("instax-wide"), 3),
    [landscape("small-card"), landscape("large-card")],
  ]),
  ribbonS.columns("mixed-postcard-cards", "明信片与卡片混排", [
    [portrait("postcard")],
    [portrait("postcard")],
    [portrait("small-card"), portrait("large-card")],
  ]),
  ribbonS.explicit("mixed-large-postcard", "大明信片混排", [
    at(landscape("large-postcard"), 3, 4),
    at(portrait("postcard"), 172, 21),
    at(landscape("small-card"), 3, 127),
    at(landscape("large-card"), 84, 123),
  ]),
];

const RIBBON_L_LAYOUTS: LayoutTemplate[] = [
  ribbonL.grid(portrait("small-card"), "小卡", 6, 3),
  ribbonL.grid(landscape("small-card"), "小卡", 4, 4),
  ribbonL.grid(portrait("large-card"), "大卡", 5, 3),
  ribbonL.grid(landscape("large-card"), "大卡", 4, 4),
  ribbonL.grid(landscape("instax-wide"), "富士拍立得", 3, 3),
  ribbonL.grid(portrait("instax-wide"), "富士拍立得", 4, 2),
  ribbonL.grid(portrait("photo-l"), "L判", 4, 2),
  ribbonL.grid(landscape("large-postcard"), "大明信片", 2, 2),
  ribbonL.grid(portrait("tarot"), "常规塔罗", 5, 2),
  ribbonL.grid(portrait("tarot-es"), "ES塔罗", 5, 2),
  ribbonL.rows("mixed-large-postcard", "大明信片混排", [
    repeat(portrait("large-postcard"), 3),
    [landscape("instax-wide"), portrait("large-card"), portrait("small-card")],
  ]),
  ribbonL.rows("postcard-five", "明信片横竖混排", [
    repeat(portrait("postcard"), 3),
    repeat(landscape("postcard"), 2),
  ]),
  ribbonL.rows("mixed-postcard", "明信片混排", [
    repeat(portrait("postcard"), 3),
    [landscape("instax-wide"), landscape("photo-l"), portrait("large-card")],
  ]),
  ribbonL.columns("photo-l-eight", "L判横竖混排", [
    repeat(landscape("photo-l"), 3),
    repeat(landscape("photo-l"), 3),
    repeat(portrait("photo-l"), 2),
  ]),
  ribbonL.rows("mixed-long-card", "长卡混排", [
    repeat(portrait("long-card"), 4),
    [landscape("instax-wide"), landscape("photo-l")],
  ]),
  ribbonL.explicit("mixed-photo-2l", "2L判错落混排", [
    at(portrait("photo-2l"), 0, 0),
    at(portrait("photo-2l"), 233, 0),
    at(portrait("photo-2l"), 116.5, 82),
    at(landscape("large-card"), 14, 188),
  ]),
];

const LARGE_WINDOW_S_LAYOUTS: LayoutTemplate[] = [
  largeWindowS.grid(portrait("small-card"), "小卡", 5, 2),
  largeWindowS.grid(landscape("small-card"), "小卡", 3, 3),
  largeWindowS.grid(portrait("large-card"), "大卡", 4, 2),
  largeWindowS.grid(landscape("large-card"), "大卡", 3, 3),
  largeWindowS.grid(landscape("instax-wide"), "富士拍立得", 2, 2),
  largeWindowS.grid(portrait("photo-l"), "L判", 3, 1),
  largeWindowS.grid(landscape("photo-l"), "L判", 2, 2),
  largeWindowS.grid(portrait("photo-2l"), "2L判", 2, 1),
  largeWindowS.grid(portrait("postcard"), "明信片", 3, 1),
  largeWindowS.grid(portrait("large-postcard"), "大明信片", 2, 1),
  largeWindowS.grid(portrait("tarot"), "常规塔罗", 4, 1),
  largeWindowS.grid(portrait("tarot-es"), "ES塔罗", 4, 1),
  largeWindowS.grid(portrait("long-card"), "长卡", 3, 1),
  largeWindowS.rows("mixed-instax-cards", "拍立得与小卡混排", [
    repeat(portrait("instax-wide"), 3),
    [landscape("instax-wide"), landscape("instax-wide"), portrait("small-card")],
  ]),
  largeWindowS.columns("postcard-three", "明信片横竖混排", [
    [portrait("postcard")],
    repeat(landscape("postcard"), 2),
  ]),
  largeWindowS.explicit("mixed-large-postcard", "大明信片混排", [
    at(landscape("large-postcard"), 6, 5),
    at(portrait("postcard"), 178, 26),
    at(landscape("small-card"), 1, 133),
    at(landscape("large-card"), 88, 131),
  ]),
];

const LARGE_WINDOW_L_LAYOUTS: LayoutTemplate[] = [
  largeWindowL.grid(portrait("small-card"), "小卡", 6, 3),
  largeWindowL.grid(landscape("small-card"), "小卡", 4, 4),
  largeWindowL.grid(portrait("large-card"), "大卡", 5, 3),
  largeWindowL.grid(landscape("large-card"), "大卡", 4, 4),
  largeWindowL.grid(landscape("instax-wide"), "富士拍立得", 3, 3),
  largeWindowL.grid(portrait("instax-wide"), "富士拍立得", 4, 2),
  largeWindowL.grid(portrait("photo-l"), "L判", 4, 2),
  largeWindowL.grid(landscape("large-postcard"), "大明信片", 2, 2),
  largeWindowL.grid(portrait("tarot"), "常规塔罗", 5, 2),
  largeWindowL.grid(portrait("tarot-es"), "ES塔罗", 4, 2),
  largeWindowL.rows("mixed-large-postcard", "大明信片混排", [
    repeat(portrait("large-postcard"), 3),
    [
      landscape("large-card"),
      landscape("instax-wide"),
      portrait("small-card"),
      portrait("small-card"),
    ],
  ]),
  largeWindowL.rows("postcard-five", "明信片横竖混排", [
    repeat(portrait("postcard"), 3),
    repeat(landscape("postcard"), 2),
  ]),
  largeWindowL.rows("mixed-postcard", "明信片混排", [
    repeat(portrait("postcard"), 3),
    [landscape("instax-wide"), landscape("photo-l"), portrait("large-card")],
  ]),
  largeWindowL.columns("mixed-photo-l", "L判混排", [
    repeat(landscape("photo-l"), 3),
    repeat(landscape("photo-l"), 3),
    [portrait("instax-wide"), landscape("large-card"), landscape("small-card")],
  ]),
  largeWindowL.rows("mixed-long-card", "长卡混排", [
    repeat(portrait("long-card"), 4),
    [landscape("instax-wide"), portrait("large-card"), portrait("small-card")],
  ]),
  largeWindowL.explicit("mixed-photo-2l", "2L判错落混排", [
    at(portrait("photo-2l"), 0, 0),
    at(portrait("photo-2l"), 223, 0),
    at(portrait("photo-2l"), 111.5, 82),
    at(landscape("large-card"), 11, 188),
    at(landscape("small-card"), 251, 188),
  ]),
];

export const PAPER_LAYOUTS: LayoutTemplate[] = [
  ...RIBBON_S_LAYOUTS,
  ...RIBBON_L_LAYOUTS,
  ...LARGE_WINDOW_S_LAYOUTS,
  ...LARGE_WINDOW_L_LAYOUTS,
];
