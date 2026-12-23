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
