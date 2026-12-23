import { describe, expect, it } from "vitest";
import { parseHexColour, shadeColour } from "./colour";
import { checkCompatibility } from "./compatibility";
import { rotatedBounds } from "./geometry";
import {
  createHistory,
  HISTORY_LIMIT,
  HISTORY_MERGE_WINDOW_MS,
  recordEdit,
  redo,
  undo,
} from "./history";
import { distributeAlongAxis } from "./layout";
import { merchandiseFootprint, type MerchandiseDefinition } from "./merchandise";
import type { DisplayPanelDefinition } from "./panel";
import { generatePatternPositions, type PatternSettings } from "./pattern";

const card: MerchandiseDefinition = {
  id: "card",
  name: "Card",
  category: "card",
  dimensions: { widthMm: 54, heightMm: 86 },
  geometry: { type: "rectangle" },
  orientations: ["portrait", "landscape"],
  rotation: { enabled: true, defaultDegrees: 0 },
};

const panel: DisplayPanelDefinition = {
  id: "panel",
  size: { widthMm: 200, heightMm: 100 },
  shape: { type: "rectangle" },
  padding: { top: 10, right: 0, bottom: 0, left: 0 },
};

describe("merchandiseFootprint", () => {
  it("swaps sides by orientation and leaves the definition unchanged", () => {
    expect(merchandiseFootprint(card, "landscape")).toEqual({ widthMm: 86, heightMm: 54 });
    expect(merchandiseFootprint(card, "portrait")).toEqual({ widthMm: 54, heightMm: 86 });
    expect(card.dimensions).toEqual({ widthMm: 54, heightMm: 86 });
  });
});

describe("distributeAlongAxis", () => {
  it("shares spare room evenly", () => {
    expect(distributeAlongAxis([10, 10], 26)).toEqual([2, 14]);
  });

  it("caps the gap and centres the items", () => {
    expect(distributeAlongAxis([10, 10], 100)).toEqual([34, 56]);
  });

  it("overlaps evenly from edge to edge when items are too long", () => {
    expect(distributeAlongAxis([40, 40, 40], 100)).toEqual([0, 30, 60]);
  });

  it("centres a single item", () => {
    expect(distributeAlongAxis([20], 100)).toEqual([40]);
  });
});

describe("checkCompatibility", () => {
  const item = { xMm: 0, yMm: 10, widthMm: 50, heightMm: 80 };

  it("distinguishes fitting, overlapping and out-of-bounds items", () => {
    expect(checkCompatibility(panel, [item, { ...item, xMm: 50 }])).toBe("fits");
    expect(checkCompatibility(panel, [item, { ...item, xMm: 40 }])).toBe("fits-with-overlap");
    expect(checkCompatibility(panel, [{ ...item, xMm: 160 }])).toBe("out-of-bounds");
  });

  it("respects padding and rotation", () => {
    expect(checkCompatibility(panel, [{ ...item, yMm: 5 }])).toBe("out-of-bounds");
    expect(checkCompatibility(panel, [{ ...item, xMm: 0, rotationDegrees: 90 }])).toBe(
      "out-of-bounds",
    );
  });

  it("computes rotated bounds around the centre", () => {
    const bounds = rotatedBounds({ xMm: 0, yMm: 0, widthMm: 20, heightMm: 10 }, 90);
    expect(bounds.widthMm).toBeCloseTo(10);
    expect(bounds.heightMm).toBeCloseTo(20);
    expect(bounds.xMm).toBeCloseTo(5);
    expect(bounds.yMm).toBeCloseTo(-5);
  });
});

describe("generatePatternPositions", () => {
  const area = { xMm: 0, yMm: 0, widthMm: 100, heightMm: 100 };
  const settings: PatternSettings = {
    type: "dots",
    colour: "#FFFFFF",
    sizeMm: 4,
    density: 1,
  };

  it("returns nothing for a solid surface", () => {
    expect(generatePatternPositions(area, { ...settings, type: "solid" })).toEqual([]);
  });

  it("adds motifs as density rises", () => {
    const normal = generatePatternPositions(area, settings).length;
    const dense = generatePatternPositions(area, { ...settings, density: 2 }).length;
    expect(dense).toBeGreaterThan(normal * 3);
  });

  it.each([
    [4, 0.5],
    [4, 2],
    [40, 0.5],
    [40, 2],
  ])("covers the area without touching motifs at size %d, density %d", (sizeMm, density) => {
    const positions = generatePatternPositions(area, { ...settings, sizeMm, density });
    const xs = positions.map((position) => position.xMm);
    const ys = positions.map((position) => position.yMm);
    expect(Math.min(...xs, ...ys)).toBeLessThanOrEqual(0);
    expect(Math.max(...xs)).toBeGreaterThanOrEqual(100);
    expect(Math.max(...ys)).toBeGreaterThanOrEqual(100);

    const [first, ...others] = positions;
    const distances = others.map((other) =>
      Math.hypot(other.xMm - (first?.xMm ?? 0), other.yMm - (first?.yMm ?? 0)),
    );
    expect(Math.min(...distances)).toBeGreaterThan(sizeMm);
  });
});

describe("history", () => {
  it("undoes, redoes and clears redo after a new edit", () => {
    let history = createHistory(0);
    history = recordEdit(history, 1, { key: "a", at: 0 });
    history = recordEdit(history, 2, { key: "b", at: 1 });
    expect(undo(history).present).toBe(1);
    expect(redo(undo(history)).present).toBe(2);
    expect(recordEdit(undo(history), 9, { key: "c", at: 2 }).future).toEqual([]);
  });

  it("merges rapid edits with the same key", () => {
    let history = createHistory(0);
    history = recordEdit(history, 1, { key: "drag", at: 0 });
    history = recordEdit(history, 2, { key: "drag", at: 100 });
    expect(undo(history).present).toBe(0);
    history = recordEdit(history, 3, { key: "drag", at: 101 + HISTORY_MERGE_WINDOW_MS });
    expect(undo(history).present).toBe(2);
  });

  it("limits how much it remembers and tolerates empty stacks", () => {
    let history = createHistory(0);
    expect(undo(history)).toBe(history);
    expect(redo(history)).toBe(history);
    for (let value = 1; value <= HISTORY_LIMIT + 10; value += 1) {
      history = recordEdit(history, value, { key: `edit-${value}`, at: value });
    }
    expect(history.past).toHaveLength(HISTORY_LIMIT);
  });
});

describe("colour", () => {
  it("parses hex input", () => {
    expect(parseHexColour(" a34f63 ")).toBe("#A34F63");
    expect(parseHexColour("#fff")).toBeNull();
    expect(parseHexColour("rose")).toBeNull();
  });

  it("shades towards white and black", () => {
    expect(shadeColour("#808080", 1)).toBe("#FFFFFF");
    expect(shadeColour("#808080", -1)).toBe("#000000");
    expect(shadeColour("#808080", 0)).toBe("#808080");
  });
});
