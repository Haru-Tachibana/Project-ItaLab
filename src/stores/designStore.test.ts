import { beforeEach, describe, expect, it } from "vitest";
import { colourOf, designSchema } from "@/domain/design";
import { createHistory } from "@/domain/history";
import { createDefaultDesign, selectDesign, useDesignStore } from "./designStore";

const current = () => selectDesign(useDesignStore.getState());
const actions = () => useDesignStore.getState();

beforeEach(() => {
  useDesignStore.setState({ history: createHistory(createDefaultDesign("ribbon-s")) });
});

describe("designStore", () => {
  it("starts with a valid design", () => {
    expect(designSchema.parse(current())).toEqual(current());
  });

  it("applies a bag's own default look until the user customises it", () => {
    actions().selectBag("large-window-s");
    expect(current().appearance.materialId).toBe("nylon");

    actions().setColour("body", "#112233");
    actions().selectBag("ribbon-l");
    expect(current().appearance.colours.body).toBe("#112233");
    expect(current().appearance.materialId).toBe("nylon");
  });

  it("keeps parts in the colour of the body until they get their own", () => {
    actions().setColour("body", "#112233");
    expect(colourOf(current().appearance, "ribbon")).toBe("#112233");

    actions().setColour("ribbon", "#445566");
    actions().setColour("body", "#778899");
    expect(colourOf(current().appearance, "ribbon")).toBe("#445566");
    expect(colourOf(current().appearance, "lining")).toBe("#778899");

    actions().hideComponent("ribbon");
    actions().matchBodyColour("ribbon");
    expect(current().appearance.visibleComponents.ribbon).toBe(true);
    expect(colourOf(current().appearance, "ribbon")).toBe("#778899");
  });

  it("removes a bow and adds it again by colouring it", () => {
    actions().selectBag("large-window-s");
    expect(current().appearance.visibleComponents.bow).toBe(true);
    actions().hideComponent("bow");
    actions().setColour("bow", "#112233");
    expect(current().appearance.visibleComponents.bow).toBe(true);
    actions().hideComponent("bow");
    expect(current().appearance.visibleComponents.bow).toBe(false);
    expect(current().appearance.colours.bow).toBe("#112233");
  });

  it("starts another model with its own decorations and keeps the colours", () => {
    actions().setColour("ribbon", "#112233");
    actions().hideComponent("ribbon");
    actions().selectBag("large-window-l");
    expect(current().appearance.visibleComponents.bow).toBe(true);
    expect(current().appearance.colours.ribbon).toBe("#112233");
  });

  it("undoes and redoes edits across slices", () => {
    actions().setMaterial("leather");
    actions().selectBag("ribbon-l");
    actions().undo();
    expect(current().bagId).toBe("ribbon-s");
    expect(current().appearance.materialId).toBe("leather");
    actions().undo();
    expect(current().appearance.materialId).toBe("satin");
    actions().redo();
    expect(current().appearance.materialId).toBe("leather");
  });

  it("merges a colour drag into one undo step", () => {
    const original = current().appearance.colours.body;
    actions().setColour("body", "#111111");
    actions().setColour("body", "#222222");
    actions().undo();
    expect(current().appearance.colours.body).toBe(original);
  });

  it("does not record edits that change nothing", () => {
    actions().selectBag("ribbon-s");
    actions().resetAppearance();
    expect(useDesignStore.getState().history.past).toHaveLength(0);
  });

  it("keeps each panel's layout and content when switching bag and mode", () => {
    const templateId = "ribbon-s-panel/small-card-portrait-4x2";
    actions().selectTemplate(templateId);
    const design = current();
    const content = {
      [templateId]: {
        "slot-1": { assetId: "a" },
      },
    };
    useDesignStore.setState({
      history: createHistory({
        ...design,
        layout: {
          ...design.layout,
          predefinedByPanel: { "ribbon-s-panel": { templateId, contentByTemplate: content } },
        },
      }),
    });

    actions().setLayoutMode("full-panel");
    actions().selectBag("ribbon-l");
    actions().selectTemplate("ribbon-l-panel/small-card-portrait-6x3");
    actions().selectBag("ribbon-s");
    actions().selectTemplate("ribbon-s-panel/large-card-portrait-4x2");

    expect(current().layout.predefinedByPanel["ribbon-s-panel"]?.contentByTemplate).toEqual(
      content,
    );
  });

  it("refuses a layout made for another panel", () => {
    expect(() => actions().selectTemplate("ribbon-l-panel/small-card-portrait-6x3")).toThrow();
  });
});
