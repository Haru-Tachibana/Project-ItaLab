import { expect, test, type Page } from "@playwright/test";

/** Creates a two-colour PNG in the browser, so that crops and rotations change its pixels. */
async function createPicture(page: Page, name: string, colours: [string, string]) {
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

function panelPixels(page: Page): Promise<string> {
  return page
    .getByRole("group", { name: "痛层，点击位置可以选中" })
    .locator("canvas")
    .evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
}

async function expectPanelChange(page: Page, action: () => Promise<void>) {
  const before = await panelPixels(page);
  await action();
  await expect.poll(() => panelPixels(page)).not.toBe(before);
}

test("a visitor picks a layout and fills it with pictures", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/design/merchandise");
  await page.getByRole("link", { name: "去选布局" }).click();

  await expect(page.getByText("共 28 种布局")).toBeVisible();
  await page.getByText("拍立得", { exact: true }).click();
  await page.getByLabel("排列").selectOption("uniform");
  await page.getByRole("button", { name: /富士拍立得横排 2×2/ }).click();
  await expect(page.getByText("已选：富士拍立得横排 2×2")).toBeVisible();
  await page.getByRole("link", { name: "下一步" }).click();
  await expect(page.getByText("已放 0 / 4")).toBeVisible();

  await page
    .locator('input[type="file"]')
    .setInputFiles([
      await createPicture(page, "red.png", ["#CC2244", "#FFCCDD"]),
      await createPicture(page, "blue.png", ["#2244CC", "#CCDDFF"]),
      { name: "photo.heic", mimeType: "image/heic", buffer: Buffer.from("x") },
      { name: "broken.png", mimeType: "image/png", buffer: Buffer.from("x") },
    ]);
  await expect(page.getByRole("alert")).toContainText("photo.heic: 不支持这种格式");
  await expect(page.getByRole("alert")).toContainText("broken.png: 图片打不开");

  const red = page.getByRole("button", { name: "使用 red.png" });
  const blue = page.getByRole("button", { name: "使用 blue.png" });
  await expectPanelChange(page, () => red.click());
  await expect(page.getByText("第 2 个，共 4 个")).toBeVisible();
  await blue.click();
  await expect(page.getByText("已放 2 / 4")).toBeVisible();

  await page.getByText("全部同一张").click();
  await blue.click();
  await expect(page.getByText("已放 4 / 4")).toBeVisible();

  await page.getByText("多张轮流").click();
  await red.click();
  await blue.click();
  await expectPanelChange(page, () => page.getByRole("button", { name: "填满所有位置" }).click());

  await expectPanelChange(page, () => page.getByRole("button", { name: "旋转 90°" }).click());
  await page.getByRole("button", { name: "重置裁剪" }).click();
  await page.getByRole("application").focus();
  await expectPanelChange(page, () => page.getByLabel("缩放").fill("2"));

  const cropArea = page.getByRole("application");
  await cropArea.scrollIntoViewIfNeeded();
  const box = await cropArea.boundingBox();
  if (!box) {
    throw new Error("Crop area is not visible");
  }
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await expectPanelChange(page, async () => {
    await page.mouse.move(centre.x, centre.y);
    await page.mouse.down();
    await page.mouse.move(centre.x + 60, centre.y, { steps: 5 });
    await page.mouse.up();
  });

  await page.getByRole("button", { name: "从设计中移除 red.png" }).click();
  await expect(page.getByText("已放 2 / 4")).toBeVisible();
  await page.getByRole("button", { name: "填满所有位置" }).click();
  await expect(page.getByText("已放 4 / 4")).toBeVisible();
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByText("已放 2 / 4")).toBeVisible();
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByText("已放 4 / 4")).toBeVisible();
  expect(errors).toEqual([]);
});

test("clicking a slot on the panel picks it", async ({ page }) => {
  await page.goto("/design/layout");
  await page.getByRole("button", { name: /富士拍立得横排 2×2/ }).click();
  await page.getByRole("link", { name: "下一步" }).click();
  const canvas = page.getByRole("group", { name: "痛层，点击位置可以选中" }).locator("canvas");
  const box = await canvas.boundingBox();
  if (!box) {
    throw new Error("Panel is not visible");
  }
  await canvas.click({ position: { x: box.width * 0.7, y: box.height * 0.75 } });
  await expect(page.getByText("第 4 个，共 4 个")).toBeVisible();
});
