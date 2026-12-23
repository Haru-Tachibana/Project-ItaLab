import { describe, expect, it } from "vitest";
import { safeFileName } from "./downloadFile";

describe("safeFileName", () => {
  it("keeps Chinese names and replaces characters that file systems refuse", () => {
    expect(safeFileName("生日痛包", ".png")).toBe("生日痛包.png");
    expect(safeFileName('a/b\\c:d*"e"', ".jpg")).toBe("a-b-c-d--e-.jpg");
    expect(safeFileName("../秘密", ".png")).toBe("-秘密.png");
    expect(safeFileName("  ", ".italab")).toBe("Italab.italab");
  });
});
