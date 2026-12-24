export interface ColourSwatch {
  name: string;
  hex: string;
}

/** Preset colours, ordered from light through warm to cool and dark. */
export const COLOUR_SWATCHES: readonly ColourSwatch[] = [
  { name: "白色", hex: "#FFFFFF" },
  { name: "奶白", hex: "#FAF4E8" },
  { name: "米杏", hex: "#F2E8DA" },
  { name: "奶黄", hex: "#E8CF8E" },
  { name: "樱粉", hex: "#F0C9D2" },
  { name: "藕粉", hex: "#D3A0AE" },
  { name: "玫瑰", hex: "#A34F63" },
  { name: "酒红", hex: "#7A2438" },
  { name: "焦糖", hex: "#A9744F" },
  { name: "豆绿", hex: "#A9C3AE" },
  { name: "墨绿", hex: "#33594B" },
  { name: "雾蓝", hex: "#8FA9CF" },
  { name: "藏青", hex: "#2E3F63" },
  { name: "浅紫", hex: "#C8B6DB" },
  { name: "葡萄紫", hex: "#6A4C86" },
  { name: "银灰", hex: "#B9B6BB" },
  { name: "灰色", hex: "#8E8B94" },
  { name: "黑色", hex: "#262326" },
];
