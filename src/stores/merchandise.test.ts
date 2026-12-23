import { beforeEach, describe, expect, it } from "vitest";
import { checkImageFile, MAXIMUM_IMAGE_MEGABYTES } from "@/services/assets/pictureFile";
import { designSchema } from "@/domain/design";
import { createHistory } from "@/domain/history";
import { createDefaultDesign, selectDesign, useDesignStore } from "./designStore";
import { useEditorStore } from "./editorStore";
import { placeNewPictures } from "./placeNewPictures";

const TEMPLATE_ID = "ribbon-s-panel/small-card-portrait-4x2";
const actions = () => useDesignStore.getState();
const design = () => selectDesign(useDesignStore.getState());
const content = () =>
  design().layout.predefinedByPanel["ribbon-s-panel"]?.contentByTemplate[TEMPLATE_ID] ?? {};

beforeEach(() => {
  useEditorStore.setState({ assignmentMode: "individual" });
  useDesignStore.setState({ history: createHistory(createDefaultDesign("ribbon-s")) });
  actions().selectTemplate(TEMPLATE_ID);
  actions().addPictures(["cat", "dog"], {});
});

describe("merchandise content", () => {
  it("assigns, replaces and clears one slot without touching others", () => {
    actions().assignAsset("slot-1", "cat");
    actions().assignAsset("slot-2", "dog");
    const untouched = content()["slot-2"];
    actions().assignAsset("slot-1", "dog");
    expect(content()["slot-1"]).toEqual({ assetId: "dog" });
    expect(content()["slot-2"]).toBe(untouched);
    actions().clearSlot("slot-1");
    expect(content()["slot-1"]).toBeUndefined();
    expect(designSchema.parse(design())).toEqual(design());
  });

  it("removes a picture from every layout and restores it with undo", () => {
    actions().fillAllSlots(["slot-1", "slot-2"], ["cat", "dog"]);
    actions().removeAsset("cat");
    expect(design().assetIds).toEqual(["dog"]);
    expect(Object.keys(content())).toEqual(["slot-2"]);
    actions().undo();
    expect(design().assetIds).toEqual(["cat", "dog"]);
    expect(content()["slot-1"]?.assetId).toBe("cat");
  });

  it("keeps pictures when trying another layout", () => {
    actions().fillAllSlots(["slot-1"], ["cat"]);
    actions().selectTemplate("ribbon-s-panel/large-card-portrait-4x2");
    actions().selectTemplate(TEMPLATE_ID);
    expect(content()["slot-1"]?.assetId).toBe("cat");
  });
});

describe("placeNewPictures", () => {
  const SLOT_COUNT = 8;
  const shown = () => Object.values(content()).map((slot) => slot.assetId);

  it("fills only the empty slots, in turns", () => {
    actions().assignAsset("slot-1", "cat");
    placeNewPictures(["fox", "owl"]);
    expect(content()["slot-1"]?.assetId).toBe("cat");
    expect(shown()).toHaveLength(SLOT_COUNT);
    expect(content()["slot-2"]?.assetId).toBe("fox");
    expect(content()["slot-3"]?.assetId).toBe("owl");
  });

  it("replaces every slot when repeating one picture, and undoes in one step", () => {
    actions().assignAsset("slot-1", "cat");
    useEditorStore.setState({ assignmentMode: "repeat" });
    placeNewPictures(["fox"]);
    expect(shown()).toEqual(Array.from({ length: SLOT_COUNT }, () => "fox"));
    actions().undo();
    expect(shown()).toEqual(["cat"]);
    expect(design().assetIds).toEqual(["cat", "dog"]);
  });
});

describe("checkImageFile", () => {
  it("accepts supported images and explains refusals", () => {
    expect(checkImageFile(new File(["x"], "a.png", { type: "image/png" }))).toBeNull();
    expect(checkImageFile(new File(["x"], "a.heic", { type: "image/heic" }))).toBe(
      "unsupported-type",
    );
    const large = new File(["x"], "a.png", { type: "image/png" });
    Object.defineProperty(large, "size", { value: (MAXIMUM_IMAGE_MEGABYTES + 1) * 1024 * 1024 });
    expect(checkImageFile(large)).toBe("too-large");
  });
});
