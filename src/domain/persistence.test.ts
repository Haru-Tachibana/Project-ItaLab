import { describe, expect, it } from "vitest";
import { createDefaultDesign } from "@/stores/designStore";
import { duplicateDesign, isSameAppearance } from "./design";
import { applyMigrations, parseStoredDesign } from "./designMigrations";
import { createHistory, mapHistory, recordEdit, undo } from "./history";

describe("design migrations", () => {
  const migrations = {
    1: (design: Record<string, unknown>) => ({ ...design, title: design.name }),
    2: (design: Record<string, unknown>) => ({ ...design, title: `${String(design.title)}!` }),
  };

  it("runs every step in order", () => {
    expect(applyMigrations({ schemaVersion: 1, name: "a" }, migrations, 3)).toEqual({
      schemaVersion: 3,
      name: "a",
      title: "a!",
    });
  });

  it("refuses versions it cannot upgrade", () => {
    expect(() => applyMigrations({ schemaVersion: 4 }, migrations, 3)).toThrow(/newer/);
    expect(() => applyMigrations({ schemaVersion: 0 }, migrations, 3)).toThrow(/No migration/);
    expect(() => applyMigrations({}, migrations, 3)).toThrow(/no schema version/);
    expect(() => parseStoredDesign({ schemaVersion: 1, name: "broken" })).toThrow();
  });

  describe("from version 1", () => {
    const firstColours = {
      body: "#FAF4E8",
      ribbon: "#F2E8DA",
      bow: "#F2E8DA",
      windowBorder: "#F2E8DA",
      lining: "#FAF4E8",
    };
    const storedWith = (colours: Record<string, string>) => {
      const design = createDefaultDesign();
      return { ...design, schemaVersion: 1, appearance: { ...design.appearance, colours } };
    };

    it("lets the parts of an untouched bag follow the body", () => {
      const { colours } = parseStoredDesign(storedWith(firstColours)).appearance;
      expect(colours).toEqual({
        body: "#FAF4E8",
        ribbon: null,
        bow: null,
        windowBorder: null,
        lining: null,
      });
    });

    it("keeps every colour of a bag that was changed", () => {
      const colours = { ...firstColours, body: "#7A2438" };
      expect(parseStoredDesign(storedWith(colours)).appearance.colours).toEqual(colours);
    });
  });

  it("removes the Chinese label of designs without a name, and keeps every other name", () => {
    const storedAs = (name: string) => ({ ...createDefaultDesign(), schemaVersion: 2, name });
    expect(parseStoredDesign(storedAs("未命名痛包")).name).toBe("");
    expect(parseStoredDesign(storedAs("生日的包")).name).toBe("生日的包");
  });

  it("returns a stored design unchanged", () => {
    const design = createDefaultDesign();
    expect(parseStoredDesign(structuredClone(design))).toEqual(design);
  });
});

describe("design copies", () => {
  it("compares appearances by value", () => {
    const { appearance } = createDefaultDesign();
    expect(isSameAppearance(appearance, structuredClone(appearance))).toBe(true);
    const recoloured = { ...appearance, colours: { ...appearance.colours, bow: "#112233" } };
    expect(isSameAppearance(appearance, recoloured)).toBe(false);
  });

  it("duplicates with a new identity and the same pictures", () => {
    const design = { ...createDefaultDesign(), assetIds: ["cat"] };
    const copy = duplicateDesign(design, { id: "copy", name: "Copy", now: 5 });
    expect(copy).toEqual({ ...design, id: "copy", name: "Copy", createdAt: 5, updatedAt: 5 });
  });

  it("applies a mapped change to every undo step", () => {
    const history = recordEdit(
      createHistory({ name: "a", size: 1 }),
      { name: "a", size: 2 },
      {
        key: "size",
        at: 0,
      },
    );
    const renamed = mapHistory(history, (step) => ({ ...step, name: "b" }));
    expect(undo(renamed).present).toEqual({ name: "b", size: 1 });
  });
});
