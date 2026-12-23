import { expect, test, type Page } from "@playwright/test";
import { createPicture } from "./helpers";

async function chooseMode(page: Page, name: string) {
  await page.goto("/design/layout");
  await page.getByText(name, { exact: true }).click();
}

async function upload(page: Page, name: string) {
  await page
    .locator('input[type="file"]')
    .setInputFiles(await createPicture(page, name, ["#CC2244", "#2244CC"]));
}

/** The colour at a point of the display window, given as shares of its size. */
function colourAt(page: Page, x: number, y: number): Promise<number[]> {
  return page
    .locator("main canvas")
    .first()
    .evaluate(
      (element, [left, top]) => {
        const canvas = element as HTMLCanvasElement;
        const pixel = canvas
          .getContext("2d")
          ?.getImageData(canvas.width * left, canvas.height * top, 1, 1).data;
        return [...(pixel ?? [])].slice(0, 3);
      },
      [x, y] as const,
    );
}

const RED = [204, 34, 68];
const BLUE = [34, 68, 204];

async function expectColour(page: Page, x: number, y: number, colour: number[]) {
  await expect
    .poll(async () => {
      const actual = await colourAt(page, x, y);
      return colour.every((value, index) => Math.abs(value - (actual[index] ?? 0)) < 25);
    })
    .toBe(true);
}

test("items are added, dragged, turned and kept inside the panel", async ({ page }) => {
  await chooseMode(page, "自由摆放");
  await page.getByRole("link", { name: "下一步" }).click();
  await expect(page.getByText("还没有周边")).toBeVisible();
  await expect(page.locator('input[type="file"]')).toHaveCount(0);

  await page.getByRole("button", { name: "添加 小卡" }).click();
  await expect(page.getByText("第 1 个，共 1 个")).toBeVisible();
  await upload(page, "card.png");
  await page.getByRole("button", { name: "确定" }).click();
  await expect(page.getByText("已放 1 / 1")).toBeVisible();

  // The card starts at the top left of the usable area. Dragging far past the corner stops there.
  const canvas = page.getByRole("application").locator("canvas");
  const box = await canvas.boundingBox();
  if (!box) {
    throw new Error("Panel is not visible");
  }
  await page.mouse.move(box.x + box.width * 0.05, box.y + box.height * 0.3);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.6, { steps: 4 });
  await page.mouse.move(box.x + box.width * 1.3, box.y + box.height * 1.3, { steps: 4 });
  await page.mouse.up();
  await expectColour(page, 1 - 50 / 275, 1 - 40 / 210, RED);
  await expectColour(page, 1 - 5 / 275, 1 - 40 / 210, BLUE);

  // One undo reverses the whole drag.
  await page.getByRole("button", { name: "撤销" }).click();
  await expectColour(page, 5 / 275, 60 / 210, RED);

  await page.getByLabel("旋转").fill("90");
  await expect(page.getByLabel("旋转")).toHaveValue("90");
  await page.getByRole("button", { name: "再来一件" }).click();
  await expect(page.getByText("已放 2 / 2")).toBeVisible();
  await page.getByRole("application").focus();
  await page.keyboard.press("Delete");
  await expect(page.getByText("已放 1 / 1")).toBeVisible();
});

test("a ready-made layout can be copied and adjusted", async ({ page }) => {
  await page.goto("/design/layout");
  await page.getByRole("button", { name: /富士拍立得横排 2×2/ }).click();
  await page.getByText("自由摆放", { exact: true }).click();
  await page.getByRole("button", { name: "搬过来" }).click();
  await page.getByRole("link", { name: "下一步" }).click();
  await expect(page.getByText("已放 0 / 4")).toBeVisible();
});

test("one picture fills the panel, can be cropped again, and other modes stay", async ({
  page,
}) => {
  await page.goto("/design/layout");
  await page.getByRole("button", { name: /富士拍立得横排 2×2/ }).click();
  await page.getByText("整面大图", { exact: true }).click();
  await page.getByRole("link", { name: "下一步" }).click();
  await upload(page, "poster.png");
  await page.getByLabel("缩放").fill("2");
  await page.getByRole("button", { name: "确定" }).click();
  await expectColour(page, 0.02, 0.02, RED);
  await expectColour(page, 0.98, 0.98, BLUE);

  // The window reopens with the crop as it was left.
  await page.getByRole("button", { name: "调整裁剪" }).click();
  await expect(page.getByLabel("缩放")).toHaveValue("2");
  await page.getByText("原图比例").click();
  await page.getByRole("button", { name: "确定" }).click();
  await expect(page.getByRole("button", { name: "使用 poster.png" })).toHaveCount(1);
  await page.getByText("完整显示", { exact: true }).click();
  await expect
    .poll(async () => (await colourAt(page, 0.5, 0.01)).every((value) => value > 200))
    .toBe(true);

  await expect(page.getByText("草稿已保存")).toBeVisible();
  await page.reload();
  await expectColour(page, 0.02, 0.5, RED);
  await page.goto("/design/layout");
  await page.getByText("现成布局", { exact: true }).click();
  await expect(page.getByText("已选：富士拍立得横排 2×2")).toBeVisible();
});
