/** The colours of the interface. Every theme keeps the same lightness for the same role. */
export interface ThemeColours {
  canvas: string;
  stage: string;
  stageStrong: string;
  control: string;
  ink: string;
  muted: string;
  accent: string;
  accentStrong: string;
  /** The highlight, dark enough for text and icons. */
  accentDeep: string;
}

export interface Theme {
  id: string;
  name: string;
  colours: ThemeColours;
}
