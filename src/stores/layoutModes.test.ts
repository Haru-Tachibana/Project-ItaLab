import { beforeEach, describe, expect, it } from "vitest";
import { designSchema } from "@/domain/design";
import { createHistory } from "@/domain/history";
import { getCurrentLayout } from "./currentLayout";
import { createDefaultDesign, selectDesign, useDesignStore } from "./designStore";
import { useEditorStore } from "./editorStore";
import { placeNewPictures } from "./placeNewPictures";

const TEMPLATE_ID = "ribbon-s-panel/small-card-portrait-4x2";

const current = () => selectDesign(useDesignStore.getState());
const actions = () => useDesignStore.getState();
const past = () => useDesignStore.getState().history.past.length;
const slot = (id: string) => getCurrentLayout().slots.find((candidate) => candidate.id === id);

beforeEach(() => {
  useDesignStore.setState({ history: createHistory(createDefaultDesign("ribbon-s")) });
  useEditorStore.setState({ assignmentMode: "individual", pickedSlotId: null });
});

describe("switching layout mode", () => {
  it("keeps the arrangement of every mode, on every bag", () => {
    actions().selectTemplate(TEMPLATE_ID);
    placeNewPictures(["a"]);
    const predefined = getCurrentLayout();

    actions().setLayoutMode("custom");
    actions().addItem("badge-58");
    placeNewPictures(["b"]);
    const custom = getCurrentLayout();

    actions().setLayoutMode("full-panel");
    placeNewPictures(["c"]);
    actions().selectBag("ribbon-l");
    expect(getCurrentLayout().artwork?.assetId).toBe("c");
    actions().setLayoutMode("custom");
    expect(getCurrentLayout().slots).toHaveLength(0);

    actions().selectBag("ribbon-s");
    expect(getCurrentLayout()).toEqual(custom);
    actions().setLayoutMode("predefined");
    expect(getCurrentLayout()).toEqual(predefined);
    expect(current().assetIds).toEqual(["a", "b", "c"]);
    expect(designSchema.parse(current())).toEqual(current());
  });

  it("removes a picture from every mode", () => {
    actions().selectTemplate(TEMPLATE_ID);
    placeNewPictures(["a"]);
    actions().setLayoutMode("custom");
    const id = actions().addItem("small-card");
    actions().assignAsset(id, "a");
    actions().setLayoutMode("full-panel");
    actions().showArtwork("a");

    actions().removeAsset("a");
    expect(JSON.stringify(current().layout)).not.toContain('"assetId":"a"');
    actions().setLayoutMode("custom");
    expect(getCurrentLayout().slots).toHaveLength(1);
  });
});

describe("free arrangement", () => {
  beforeEach(() => actions().setLayoutMode("custom"));

  it("keeps items inside the panel", () => {
    const id = actions().addItem("small-card");
    actions().moveItem(id, { xMm: 999, yMm: -999 });
    expect(slot(id)).toMatchObject({ xMm: 275 - 54, yMm: 20 });
    const steps = past();
    actions().moveItem(id, { xMm: 999, yMm: -999 });
    expect(past()).toBe(steps);
  });

  it("ignores an angle at which the item does not fit", () => {
    const id = actions().addItem("photo-2l");
    actions().rotateItem(id, 45);
    expect(slot(id)?.rotationDegrees).toBe(0);
    actions().rotateItem(id, 3);
    expect(slot(id)?.rotationDegrees).toBe(3);
  });

  it("switches orientation around the centre and leaves square items alone", () => {
    const card = actions().addItem("small-card");
    actions().moveItem(card, { xMm: 100, yMm: 70 });
    actions().switchItemOrientation(card);
    expect(slot(card)).toMatchObject({ xMm: 84, yMm: 86, widthMm: 86, heightMm: 54 });

    const badge = actions().addItem("badge-58");
    const steps = past();
    actions().switchItemOrientation(badge);
    expect(past()).toBe(steps);
  });

  it("copies, restacks and removes items", () => {
    const first = actions().addItem("small-card");
    actions().assignAsset(first, "a");
    const second = actions().duplicateItem(first);
    expect(getCurrentLayout().content[second]).toEqual({ assetId: "a" });
    actions().restackItem(first, "front");
    expect(getCurrentLayout().slots.map(({ id }) => id)).toEqual([second, first]);
    actions().removeItem(second);
    expect(getCurrentLayout().slots.map(({ id }) => id)).toEqual([first]);
    actions().undo();
    expect(getCurrentLayout().slots).toHaveLength(2);
  });

  it("fills and empties items like the slots of a layout", () => {
    actions().addItem("small-card");
    actions().addItem("badge-58");
    const ids = getCurrentLayout().slots.map(({ id }) => id);
    actions().fillAllSlots(ids, ["a", "b"]);
    expect(Object.values(getCurrentLayout().content).map(({ assetId }) => assetId)).toEqual([
      "a",
      "b",
    ]);
    actions().clearSlot(ids[0] ?? "");
    expect(Object.keys(getCurrentLayout().content)).toEqual([ids[1]]);
  });

  it("starts from a predefined layout without changing it", () => {
    actions().selectTemplate(TEMPLATE_ID);
    placeNewPictures(["a"]);
    const predefined = getCurrentLayout();
    actions().setLayoutMode("custom");
    actions().startFromLayout(predefined.slots, predefined.content);
    const [first] = getCurrentLayout().slots;
    expect(getCurrentLayout().slots).toHaveLength(8);
    expect(Object.keys(getCurrentLayout().content)).toHaveLength(8);
    actions().removeItem(first?.id ?? "");
    actions().setLayoutMode("predefined");
    expect(getCurrentLayout()).toEqual(predefined);
  });
});

describe("full-panel artwork", () => {
  beforeEach(() => actions().setLayoutMode("full-panel"));

  it("replaces a crop, and undo brings the old one back", () => {
    placeNewPictures(["old"]);
    actions().setArtworkFit("contain");
    actions().replaceArtworkCrop("new");
    expect(current().assetIds).toEqual(["new"]);
    expect(getCurrentLayout().artwork).toMatchObject({ assetId: "new", fitMode: "contain" });
    actions().undo();
    expect(current().assetIds).toEqual(["old"]);
    expect(getCurrentLayout().artwork?.assetId).toBe("old");
  });

  it("keeps an old crop that another layout still shows", () => {
    placeNewPictures(["old"]);
    actions().selectTemplate(TEMPLATE_ID);
    actions().assignAsset("slot-1", "old");
    actions().setLayoutMode("full-panel");
    actions().replaceArtworkCrop("new");
    expect(current().assetIds).toEqual(["old", "new"]);
  });
});
