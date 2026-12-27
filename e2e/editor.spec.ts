import { expect, test, type Page } from "@playwright/test";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

function workspace(page: Page) {
  return page.getByRole("application", { name: /整只包/ });
}

async function workspaceBox(page: Page): Promise<Box> {
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(workspace(page).locator("canvas")).toBeVisible();
  const box = await workspace(page).boundingBox();
  if (!box) {
    throw new Error("Workspace is not visible");
  }
  return box;
}

function pixels(page: Page): Promise<string> {
  return workspace(page)
    .locator("canvas")
    .evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
}

async function openEditorWithCard(page: Page) {
  await page.goto("/design/layout");
  await page.getByText("自由摆放", { exact: true }).click();
  await page.getByRole("link", { name: "下一步" }).click();
  await page.getByRole("button", { name: "添加 小卡" }).click();
  await page.getByRole("link", { name: "下一步" }).click();
  await expect(page.getByRole("heading", { name: "细细调整" })).toBeVisible();
}

/** Finds the turning handle by its colour, just above or below the item. */
async function findHandle(page: Page, box: Box) {
  const point = await workspace(page)
    .locator("canvas")
    .evaluate((element) => {
      const canvas = element as HTMLCanvasElement;
      const context = canvas.getContext("2d");
      if (!context) {
        return null;
      }
      const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
      const isAccent = (x: number, y: number) => {
        const index = (y * width + x) * 4;
        return data[index] === 255 && data[index + 1] === 139 && data[index + 2] === 176;
      };
      const ratio = width / canvas.clientWidth;
      const radius = Math.floor(5 * ratio);
      for (let y = radius; y < height - radius; y += 1) {
        for (let x = radius; x < width - radius; x += 1) {
          const isDisc = [
            [0, 0],
            [radius, 0],
            [-radius, 0],
            [0, radius],
            [0, -radius],
          ].every(([dx = 0, dy = 0]) => isAccent(x + dx, y + dy));
          if (isDisc) {
            return { x: x / ratio, y: y / ratio };
          }
        }
      }
      return null;
    });
  if (!point) {
    throw new Error("The turning handle is not visible");
  }
  return { x: box.x + point.x, y: box.y + point.y };
}

test("picking parts of the bag opens their controls", async ({ page }) => {
  await page.goto("/design/editor");
  await expect(page.getByRole("link", { name: "去选布局" })).toBeVisible();
  const box = await workspaceBox(page);
  // The lining is visible in the middle of the window.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.63);
  await expect(page.getByRole("radio", { name: "内衬" })).toBeChecked();
  const before = await pixels(page);
  await page.getByRole("button", { name: "#F0C9D2" }).click();
  await expect.poll(() => pixels(page)).not.toBe(before);

  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(() => pixels(page)).toBe(before);
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await expect.poll(() => pixels(page)).not.toBe(before);
});

test("the view zooms, moves and returns to the whole bag", async ({ page }) => {
  await page.goto("/design/editor");
  const box = await workspaceBox(page);
  const whole = await pixels(page);
  await expect(page.getByRole("button", { name: "缩小" })).toBeDisabled();
  await page.getByRole("button", { name: "看痛层" }).click();
  await expect(page.getByRole("button", { name: "看整包" })).toBeVisible();
  // The canvas is painted a moment after the buttons.
  await expect.poll(() => pixels(page)).not.toBe(whole);
  const close = await pixels(page);

  // Dragging moves the view, and does not count as picking a part.
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 80, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => pixels(page)).not.toBe(close);
  await expect(page.getByRole("radio", { name: "痛层里面" })).toBeChecked();

  await page.getByRole("button", { name: "看整包" }).click();
  await expect.poll(() => pixels(page)).toBe(whole);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -100);
  await page.keyboard.up("Control");
  await expect(page.getByRole("button", { name: "缩小" })).toBeEnabled();
});

test("an item is moved and turned by hand, one undo step each", async ({ page }) => {
  await openEditorWithCard(page);
  await page.getByRole("button", { name: "看痛层" }).click();
  const box = await workspaceBox(page);
  const start = await pixels(page);

  // The card starts in the top-left corner of the window. This brings it to the middle.
  const grab = { x: box.x + box.width * 0.2, y: box.y + box.height * 0.45 };
  await page.mouse.move(grab.x, grab.y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  const moved = await pixels(page);
  expect(moved).not.toBe(start);

  const handle = await findHandle(page, box);
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(handle.x + 60, handle.y + 10, { steps: 3 });
  await page.mouse.move(handle.x + 400, handle.y + 60, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByLabel("旋转")).not.toHaveValue("0");

  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByLabel("旋转")).toHaveValue("0");
  await expect.poll(() => pixels(page)).toBe(moved);
  await page.getByRole("button", { name: "撤销" }).click();
  await expect.poll(() => pixels(page)).toBe(start);
});

test("two fingers zoom the bag without moving items", async ({ browser, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium can simulate two fingers here");
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await openEditorWithCard(page);
  await expect(page.getByText("草稿已保存")).toBeVisible();
  const box = await workspaceBox(page);
  const whole = await pixels(page);

  const session = await context.newCDPSession(page);
  const y = box.y + box.height * 0.6;
  const centre = box.x + box.width / 2;
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", gap?: number) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints:
        gap === undefined
          ? []
          : [
              { x: centre - gap, y, id: 0 },
              { x: centre + gap, y, id: 1 },
            ],
    });
  await touch("touchStart", 40);
  for (const gap of [50, 65, 80]) {
    await touch("touchMove", gap);
  }
  await touch("touchEnd");
  await expect(page.getByRole("button", { name: "看整包" })).toBeVisible();
  expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);
  await page.getByRole("button", { name: "看整包" }).tap();
  await expect.poll(() => pixels(page)).toBe(whole);
  await context.close();
});
