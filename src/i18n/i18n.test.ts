import { describe, expect, it } from "vitest";
import { backdropRegistry } from "@/config/backdrops";
import { bagRegistry } from "@/config/bags";
import { COLOUR_SWATCHES } from "@/config/colours";
import { layoutRegistry, layoutsForPanel } from "@/config/layouts";
import { materialRegistry } from "@/config/materials";
import { merchandiseRegistry } from "@/config/merchandise";
import { panelRegistry } from "@/config/panels";
import { themeRegistry } from "@/config/themes";
import { currentStrings, designName, LANGUAGES, layoutName, matchLanguage, showLanguage } from ".";

const HAN = /\p{Script=Han}/u;

/** Every fixed text of a language, with its place. */
function textsIn(value: unknown, path = ""): [path: string, text: string][] {
  if (typeof value === "string") {
    return [[path, value]];
  }
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => textsIn(child, `${path}/${key}`));
  }
  return [];
}

describe.each(LANGUAGES)("$name", (language) => {
  it("names everything in the configuration", async () => {
    const strings = await language.load();
    const { names } = strings;
    const ids = (registry: { all: readonly { id: string }[] }) => registry.all.map(({ id }) => id);
    expect(Object.keys(names.bags).sort()).toEqual(ids(bagRegistry).sort());
    expect(Object.keys(names.materials).sort()).toEqual(ids(materialRegistry).sort());
    expect(Object.keys(names.backdrops).sort()).toEqual(ids(backdropRegistry).sort());
    expect(Object.keys(names.themes).sort()).toEqual(ids(themeRegistry).sort());
    expect(Object.keys(names.merchandise).sort()).toEqual(ids(merchandiseRegistry).sort());
    expect(Object.keys(names.colours).sort()).toEqual(COLOUR_SWATCHES.map(({ id }) => id).sort());
    for (const template of layoutRegistry.all) {
      expect(layoutName(template, strings)).not.toBe("");
    }
  });

  it("tells the layouts of one bag apart", async () => {
    const strings = await language.load();
    for (const panel of panelRegistry.all) {
      const names = layoutsForPanel(panel.id).map((template) => layoutName(template, strings));
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("leaves no text empty", async () => {
    for (const [path, text] of textsIn(await language.load())) {
      expect(text.trim(), path).not.toBe("");
    }
  });
});

describe("languages", () => {
  it("has no Chinese characters left in English", async () => {
    const english = LANGUAGES.find(({ id }) => id === "en-GB");
    for (const [path, text] of textsIn(await english?.load())) {
      expect(text, path).not.toMatch(HAN);
    }
  });

  it.each([
    [["zh-TW", "en"], "zh-CN"],
    [["en-US"], "en-GB"],
    [["fr-FR", "ja-JP"], "ja"],
    [["fr-FR"], "en-GB"],
    [[], "en-GB"],
  ])("matches a browser that asks for %j with %s", (preferred, expected) => {
    expect(matchLanguage(preferred)).toBe(expected);
  });

  it("shows the language asked for last", async () => {
    await Promise.all([showLanguage("ja"), showLanguage("en-GB")]);
    expect(currentStrings().common.next).toBe("Next");
    expect(designName({ name: "" }, currentStrings())).toBe("Untitled ita bag");
    expect(designName({ name: "My bag" }, currentStrings())).toBe("My bag");
  });
});
