import { readFile } from "node:fs/promises";
import { expect, test, type Download, type Page } from "@playwright/test";
import { createPicture } from "./helpers";

async function openDesignWithArtwork(page: Page) {
  await page.goto("/design/layout");
  await page.getByText("整面大图", { exact: true }).click();
  await page.getByRole("link", { name: "下一步" }).click();
  await page
    .locator('input[type="file"]')
    .setInputFiles(await createPicture(page, "poster.png", ["#CC2244", "#2244CC"]));
  await page.getByRole("button", { name: "确定" }).click();
  // Until the crop window closes, the save status is still about the change before this one.
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("草稿已保存")).toBeVisible();
}

async function download(page: Page, button: string): Promise<Download> {
  const started = page.waitForEvent("download");
  await page.getByRole("button", { name: button }).click();
  return started;
}

/** Decodes a downloaded picture and reads single pixels, given as shares of its size. */
async function inspect(page: Page, file: Download, type: string) {
  const bytes = await readFile(await file.path());
  return page.evaluate(
    async ({ base64, type }) => {
      const image = new Image();
      image.src = `data:${type};base64,${base64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      context?.drawImage(image, 0, 0);
      const pixel = (x: number, y: number) => [
        ...(context?.getImageData(canvas.width * x, canvas.height * y, 1, 1).data ?? []),
      ];
      return {
        width: canvas.width,
        height: canvas.height,
        longestSide: Math.max(canvas.width, canvas.height),
        corner: pixel(0.01, 0.01),
        left: pixel(0.35, 0.75),
        right: pixel(0.65, 0.75),
      };
    },
    { base64: bytes.toString("base64"), type },
  );
}

function expectArtwork({ left, right }: { left: number[]; right: number[] }) {
  // The clear film lightens the picture a little, so only the leading colour is certain.
  expect(left[0]).toBeGreaterThan((left[2] ?? 0) + 60);
  expect(right[2]).toBeGreaterThan((right[0] ?? 0) + 60);
}

test("pictures are saved in the chosen format, size and background", async ({ page }) => {
  await openDesignWithArtwork(page);
  await page.goto("/design/export");

  await page.getByText("透明", { exact: true }).click();
  const png = await download(page, "保存图片");
  expect(png.suggestedFilename()).toBe("未命名痛包.png");
  const transparent = await inspect(page, png, "image/png");
  expect(transparent.longestSide).toBe(2048);
  expect(transparent.corner[3]).toBe(0);
  expectArtwork(transparent);
  await expect(page.getByRole("img", { name: "刚保存的图片" })).toBeVisible();

  // JPG has no transparency, so the choice goes away and white takes its place.
  await page.getByText("JPG", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "透明" })).toHaveCount(0);
  await expect(page.getByRole("radio", { name: "白色" })).toBeChecked();
  await page.getByText("高清", { exact: true }).click();
  const jpg = await download(page, "保存图片");
  expect(jpg.suggestedFilename()).toBe("未命名痛包.jpg");
  const large = await inspect(page, jpg, "image/jpeg");
  expect(large.longestSide).toBe(4096);
  expect(large.corner).toEqual([255, 255, 255, 255]);
  expectArtwork(large);
});

test("the preview shows the finished bag on a chosen background", async ({ page }) => {
  await openDesignWithArtwork(page);
  await page.goto("/design/preview");
  const canvas = page.getByRole("application", { name: /成品预览/ }).locator("canvas");
  const corner = () =>
    canvas.evaluate((element) => [
      ...((element as HTMLCanvasElement).getContext("2d")?.getImageData(2, 2, 1, 1).data ?? []),
    ]);
  await page.getByText("薄荷", { exact: true }).click();
  await expect.poll(corner).toEqual([226, 244, 234, 255]);
  await page.getByRole("link", { name: "下一步" }).click();
  await expect(page.getByRole("radio", { name: "薄荷" })).toBeChecked();
});

test("a backup opens in another browser with its pictures", async ({ page, browser }) => {
  await openDesignWithArtwork(page);
  await page.goto("/design/export");
  const backup = await download(page, "保存备份");
  expect(backup.suggestedFilename()).toBe("未命名痛包.italab");
  await expect(page.getByText("备份存好了，记得放在找得到的地方。")).toBeVisible();
  const buffer = await readFile(await backup.path());

  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto("/designs");
  const chooser = other.getByLabel("打开备份");
  await chooser.setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("hello"),
  });
  await expect(other.getByRole("alert")).toContainText("这不是 Italab 的备份文件");

  await chooser.setInputFiles({
    name: "backup.italab",
    mimeType: "application/octet-stream",
    buffer,
  });
  await expect(other.getByText("“未命名痛包”已经收进我的设计。")).toBeVisible();
  await other.getByRole("button", { name: "接着做 未命名痛包" }).click();
  await expect(other.getByRole("heading", { name: "打扮包包" })).toBeVisible();
  await other.goto("/design/export");
  const picture = await download(other, "保存图片");
  expectArtwork(await inspect(other, picture, "image/png"));
  await context.close();
});

test("the export page fits a tall phone", async ({ page }) => {
  // The picture takes its width from the height of the screen, so a short one would hide a fault.
  await page.setViewportSize({ width: 375, height: 1100 });
  await page.goto("/design/export");
  const canvas = page.getByRole("img", { name: "图片预览" }).locator("canvas");
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  const file = await inspect(page, await download(page, "保存图片"), "image/png");
  expect((box?.width ?? 0) / (box?.height ?? 1)).toBeCloseTo(file.width / file.height, 1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
