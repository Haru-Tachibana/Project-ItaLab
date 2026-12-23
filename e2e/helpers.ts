import type { Page } from "@playwright/test";

/** One address for every page. */
export const ROUTES = [
  "/",
  "/design",
  "/design/configure",
  "/design/layout",
  "/design/merchandise",
  "/design/editor",
  "/design/preview",
  "/design/export",
  "/designs",
  "/designs/example",
  "/library",
  "/settings",
  "/help",
  "/missing-page",
];

/** Creates a two-colour PNG in the browser, so that crops and rotations change its pixels. */
export async function createPicture(page: Page, name: string, colours: [string, string]) {
  const dataUrl = await page.evaluate(([left, right]) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = 1200;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas is not available");
    }
    context.fillStyle = left;
    context.fillRect(0, 0, 900, 1200);
    context.fillStyle = right;
    context.fillRect(900, 0, 900, 1200);
    return canvas.toDataURL("image/png");
  }, colours);
  return {
    name,
    mimeType: "image/png",
    buffer: Buffer.from(dataUrl.split(",")[1] ?? "", "base64"),
  };
}

export function previewPixels(page: Page): Promise<string> {
  return page
    .getByRole("img", { name: /包包预览/ })
    .locator("canvas")
    .evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
}
