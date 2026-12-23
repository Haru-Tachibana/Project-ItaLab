import { bagRegistry } from "@/config/bags";
import { layoutRegistry } from "@/config/layouts";
import type { LayoutMode } from "@/domain/design";
import type { EditDesign } from "../designStore";

export interface LayoutSlice {
  setLayoutMode: (mode: LayoutMode) => void;
  selectTemplate: (templateId: string) => void;
}

export function createLayoutSlice(edit: EditDesign): LayoutSlice {
  return {
    setLayoutMode: (mode) =>
      edit("layout-mode", (design) =>
        design.layout.mode === mode ? design : { ...design, layout: { ...design.layout, mode } },
      ),
    selectTemplate: (templateId) =>
      edit("layout-template", (design) => {
        const { panelId } = bagRegistry.get(design.bagId);
        if (layoutRegistry.get(templateId).panelId !== panelId) {
          throw new Error(`Layout ${templateId} does not belong to panel ${panelId}`);
        }
        const current = design.layout.predefinedByPanel[panelId];
        if (current?.templateId === templateId && design.layout.mode === "predefined") {
          return design;
        }
        return {
          ...design,
          layout: {
            ...design.layout,
            mode: "predefined",
            predefinedByPanel: {
              ...design.layout.predefinedByPanel,
              [panelId]: { contentByTemplate: current?.contentByTemplate ?? {}, templateId },
            },
          },
        };
      }),
  };
}
