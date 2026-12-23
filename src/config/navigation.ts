/** The design journey in order. Labels come from the interface strings, keyed by step ID. */
export const DESIGN_STEPS = [
  { id: "catalogue", path: "/design" },
  { id: "configure", path: "/design/configure" },
  { id: "layout", path: "/design/layout" },
  { id: "merchandise", path: "/design/merchandise" },
  { id: "editor", path: "/design/editor" },
  { id: "preview", path: "/design/preview" },
  { id: "export", path: "/design/export" },
] as const;

export type DesignStepId = (typeof DESIGN_STEPS)[number]["id"];

export const SOURCE_CODE_URL = "https://github.com/Haru-Tachibana/Project-ItaLab";
