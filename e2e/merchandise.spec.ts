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

async function openEmptyLayout(page: Page, name: RegExp) {
  await page.goto("/design/layout");
  await page.getByRole("button", { name }).click();
  await page.getByRole("link", { name: "下一步" }).click();
}

function cropPicture(page: Page): Promise<string | null> {
  return page.getByRole("application").locator("image").first().getAttribute("transform");
}

test("a visitor picks a layout, crops pictures and places them", async ({ page }) => {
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

  const upload = page.locator('input[type="file"]');
  await upload.setInputFiles([
    await createPicture(page, "red.png", ["#CC2244", "#FFCCDD"]),
    await createPicture(page, "blue.png", ["#2244CC", "#CCDDFF"]),
    { name: "photo.heic", mimeType: "image/heic", buffer: Buffer.from("x") },
    { name: "broken.png", mimeType: "image/png", buffer: Buffer.from("x") },
  ]);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("第 1 张，共 2 张");
  await expect(page.getByText("已放 0 / 4")).toBeVisible();

  // Cancel restores the picture and keeps the window open.
  const original = await cropPicture(page);
  await dialog.getByLabel("缩放").fill("3");
  await dialog.getByLabel("旋转").fill("37");
  expect(await cropPicture(page)).not.toBe(original);
  await dialog.getByRole("button", { name: "取消" }).click();
  expect(await cropPicture(page)).toBe(original);
  await expect(dialog).toBeVisible();

  await dialog.getByRole("application").hover();
  await page.mouse.wheel(0, -300);
  await expect.poll(() => cropPicture(page)).not.toBe(original);
  await dialog.getByRole("button", { name: "转 90°" }).click();
  await expect(dialog.getByLabel("旋转")).toHaveValue("90");
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toContainText("第 2 张，共 2 张");
  await dialog.getByRole("button", { name: "确定" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText("已放 4 / 4")).toBeVisible();
  await expect(page.getByRole("alert")).toContainText("photo.heic: 不支持这种格式");
  await expect(page.getByRole("alert")).toContainText("broken.png: 图片打不开");
  const red = page.getByRole("button", { name: "使用 red.png" });
  const blue = page.getByRole("button", { name: "使用 blue.png" });

  await expectPanelChange(page, () => blue.click());
  await page.getByText("全部同一张").click();
  await expectPanelChange(page, () => red.click());
  await page.getByText("多张轮流").click();
  await red.click();
  await blue.click();
  await expectPanelChange(page, () => page.getByRole("button", { name: "填满所有位置" }).click());

  await page.getByRole("button", { name: "从设计中移除 red.png" }).click();
  await expect(page.getByText("已放 2 / 4")).toBeVisible();
  await page.getByRole("button", { name: "填满所有位置" }).click();
  await expect(page.getByText("已放 4 / 4")).toBeVisible();
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByText("已放 2 / 4")).toBeVisible();
  expect(errors).toEqual([]);
});

test("closing the crop window leaves the picture out", async ({ page }) => {
  await openEmptyLayout(page, /富士拍立得横排 2×2/);
  await page
    .locator('input[type="file"]')
    .setInputFiles(await createPicture(page, "red.png", ["#CC2244", "#FFCCDD"]));
  await page.getByRole("button", { name: "不添加这张图片" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByText("已放 0 / 4")).toBeVisible();
  await expect(page.getByRole("button", { name: "使用 red.png" })).toHaveCount(0);
});

test("the confirmed picture matches the crop window", async ({ page }) => {
  await openEmptyLayout(page, /富士拍立得横排 2×2/);
  // The left half is red. Dragging the picture far right leaves only red inside the frame.
  await page
    .locator('input[type="file"]')
    .setInputFiles(await createPicture(page, "red.png", ["#CC2244", "#22CC44"]));
  await page.getByLabel("缩放").fill("3");
  const box = await page.getByRole("application").boundingBox();
  if (!box) {
    throw new Error("Crop area is not visible");
  }
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 2, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await page.getByRole("button", { name: "确定" }).click();

  const corners = await page
    .getByRole("button", { name: "使用 red.png" })
    .locator("img")
    .evaluate((element) => {
      const image = element as HTMLImageElement;
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      context?.drawImage(image, 0, 0);
      const sample = (x: number, y: number) => [...(context?.getImageData(x, y, 1, 1).data ?? [])];
      return {
        aspect: canvas.width / canvas.height,
        colours: [sample(4, 4), sample(canvas.width - 5, canvas.height - 5)],
      };
    });
  expect(corners.aspect).toBeCloseTo(108 / 86, 1);
  for (const [red = 0, green = 0, , alpha] of corners.colours) {
    expect(red).toBeGreaterThan(180);
    expect(green).toBeLessThan(60);
    expect(alpha).toBe(255);
  }
});

test("two fingers zoom the picture on a touch screen", async ({ browser, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium can simulate two fingers here");
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await openEmptyLayout(page, /富士拍立得横排 2×2/);
  await page
    .locator('input[type="file"]')
    .setInputFiles(await createPicture(page, "red.png", ["#CC2244", "#FFCCDD"]));
  const box = await page.getByRole("application").boundingBox();
  if (!box) {
    throw new Error("Crop area is not visible");
  }
  const y = box.y + box.height / 2;
  const centreX = box.x + box.width / 2;
  const fingers = (gap: number) => [
    { x: centreX - gap, y, id: 0 },
    { x: centreX + gap, y, id: 1 },
  ];
  const session = await context.newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", gap?: number) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: gap === undefined ? [] : fingers(gap),
    });
  await touch("touchStart", 30);
  for (const gap of [40, 50, 60]) {
    await touch("touchMove", gap);
  }
  await touch("touchEnd");
  await expect(page.getByLabel("缩放")).toHaveValue("2");
  expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);

  const confirm = await page.getByRole("button", { name: "确定" }).boundingBox();
  expect((confirm?.y ?? 0) + (confirm?.height ?? 0)).toBeLessThanOrEqual(844);
  await context.close();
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
