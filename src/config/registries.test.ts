import { describe, expect, it } from "vitest";
import { checkCompatibility } from "@/domain/compatibility";
import { bagAppearanceSchema } from "@/domain/design";
import { resolveLayout } from "@/domain/layout";
import { merchandiseFootprint } from "@/domain/merchandise";
import { usableArea } from "@/domain/panel";
import { appearanceRegistry } from "./appearances";
import { bagRegistry } from "./bags";
import { layoutRegistry, layoutsForPanel } from "./layouts";
import { materialRegistry } from "./materials";
import { merchandiseRegistry } from "./merchandise";
import { panelRegistry } from "./panels";
import { createRegistry } from "./registry";

const PAPER_LAYOUTS_PER_BAG = 16;

function slotsOf(templateId: string) {
  const template = layoutRegistry.get(templateId);
  return resolveLayout(template, panelRegistry.get(template.panelId), merchandiseRegistry.get);
}

describe("registries", () => {
  it("reject duplicate and unknown ids", () => {
    expect(() => createRegistry("item", [{ id: "a" }, { id: "a" }])).toThrow(/Duplicate/);
    expect(() => bagRegistry.get("missing")).toThrow(/Unknown bag/);
  });

  it("offers the four planned bags and four materials", () => {
    expect(bagRegistry.all.map((bag) => bag.id)).toEqual([
      "ribbon-s",
      "ribbon-l",
      "large-window-s",
      "large-window-l",
    ]);
    expect(materialRegistry.all.map((material) => material.id)).toEqual([
      "nylon",
      "leather",
      "satin",
      "clear-pvc",
    ]);
  });

  it("uses the agreed Ribbon S window and usable height", () => {
    const panel = panelRegistry.get("ribbon-s-panel");
    expect(panel.size).toEqual({ widthMm: 275, heightMm: 210 });
    expect(usableArea(panel)).toEqual({ xMm: 0, yMm: 20, widthMm: 275, heightMm: 190 });
  });

  it.each(appearanceRegistry.all)("appearance $id is valid", ({ appearance }) => {
    expect(bagAppearanceSchema.parse(appearance)).toEqual(appearance);
    expect(materialRegistry.has(appearance.materialId)).toBe(true);
  });
});

describe.each(bagRegistry.all)("bag $id", (bag) => {
  const panel = panelRegistry.get(bag.panelId);

  it("keeps its panel inside the body", () => {
    expect(bag.panelOrigin.xMm).toBeGreaterThan(0);
    expect(bag.panelOrigin.yMm).toBeGreaterThan(0);
    expect(bag.panelOrigin.xMm + panel.size.widthMm).toBeLessThan(bag.outerSize.widthMm);
    expect(bag.panelOrigin.yMm + panel.size.heightMm).toBeLessThan(bag.outerSize.heightMm);
  });

  it("has unique part ids, valid paths and declared colour roles", () => {
    const parts = [...bag.partsBehindPanel, ...bag.partsInFrontOfPanel];
    expect(new Set(parts.map((part) => part.id)).size).toBe(parts.length);
    for (const part of parts) {
      expect(part.pathData).not.toMatch(/NaN|undefined|Infinity/);
      if (part.type !== "hardware") {
        expect(bag.colourRoles).toContain(part.colourRole);
      }
    }
  });

  it("offers a colour only for parts it draws", () => {
    const parts = [...bag.partsBehindPanel, ...bag.partsInFrontOfPanel];
    const drawn = new Set(parts.flatMap((part) => ("colourRole" in part ? [part.colourRole] : [])));
    // The lining belongs to the panel.
    expect(new Set(bag.colourRoles)).toEqual(new Set([...drawn, "lining"]));
  });

  it("has sixteen paper layouts", () => {
    const paperLayouts = layoutsForPanel(panel.id).filter((template) =>
      slotsOf(template.id).every((slot) => slot.category !== "badge"),
    );
    expect(paperLayouts).toHaveLength(PAPER_LAYOUTS_PER_BAG);
  });
});

describe.each(layoutRegistry.all)("layout $id", (template) => {
  it("fits its panel without redefining merchandise sizes", () => {
    const panel = panelRegistry.get(template.panelId);
    const slots = slotsOf(template.id);
    expect(slots.length).toBeGreaterThan(0);
    expect(checkCompatibility(panel, slots)).not.toBe("out-of-bounds");
    for (const slot of slots) {
      const definition = merchandiseRegistry.get(slot.definitionId);
      expect(definition.orientations).toContain(slot.orientation);
      expect({ widthMm: slot.widthMm, heightMm: slot.heightMm }).toEqual(
        merchandiseFootprint(definition, slot.orientation),
      );
    }
  });
});

describe("badge counts from the reference sheets", () => {
  it.each([
    ["ribbon-s-panel", 58, [20]],
    ["ribbon-s-panel", 75, [12]],
    ["ribbon-l-panel", 58, [30, 35]],
    ["ribbon-l-panel", 75, [20]],
    ["large-window-s-panel", 58, [20]],
    ["large-window-s-panel", 75, [12]],
    ["large-window-l-panel", 58, [30]],
    ["large-window-l-panel", 75, [20]],
  ])("%s holds %d mm badges in counts %j", (panelId, diameter, counts) => {
    const matching = layoutsForPanel(panelId)
      .map((template) => slotsOf(template.id))
      .filter((slots) => slots.every((slot) => slot.definitionId === `badge-${diameter}`));
    expect(matching.map((slots) => slots.length).sort()).toEqual(counts);
  });
});
