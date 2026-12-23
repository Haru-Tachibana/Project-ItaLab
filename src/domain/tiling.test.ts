import { describe, expect, it } from "vitest";
import type { MerchandiseDefinition } from "./merchandise";
import { largestTiling } from "./tiling";

const card: MerchandiseDefinition = {
  id: "card",
  name: "Card",
  category: "card",
  dimensions: { widthMm: 50, heightMm: 100 },
  geometry: { type: "rectangle" },
  orientations: ["portrait", "landscape"],
  rotation: { enabled: true, defaultDegrees: 0 },
};

describe("largestTiling", () => {
  it("counts whole items and uses the better orientation", () => {
    expect(largestTiling({ widthMm: 200, heightMm: 149 }, card)).toBe(4);
    expect(largestTiling({ widthMm: 149, heightMm: 200 }, card)).toBe(4);
    expect(
      largestTiling({ widthMm: 149, heightMm: 200 }, { ...card, orientations: ["landscape"] }),
    ).toBe(4);
    expect(
      largestTiling({ widthMm: 200, heightMm: 149 }, { ...card, orientations: ["landscape"] }),
    ).toBe(4);
    expect(
      largestTiling({ widthMm: 90, heightMm: 200 }, { ...card, orientations: ["landscape"] }),
    ).toBe(0);
  });

  it("allows an item to fill the area exactly, and none when it is too large", () => {
    expect(largestTiling({ widthMm: 50, heightMm: 100 }, card)).toBe(1);
    expect(largestTiling({ widthMm: 49, heightMm: 99 }, card)).toBe(0);
  });
});
