import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const THEMES = [
  { name: "樱花粉", accent: "rgb(255, 139, 176)" },
  { name: "薰衣草", accent: "rgb(195, 160, 255)" },
  { name: "天空蓝", accent: "rgb(100, 191, 252)" },
  { name: "薄荷绿", accent: "rgb(95, 205, 167)" },
];

test.use({ contextOptions: { reducedMotion: "reduce" } });

/** The header holds a second, hidden copy for the other screen width. */
const swatch = (page: Page, name: string) =>
  page.getByText(name, { exact: true }).filter({ visible: true });
const mainButton = (page: Page) => page.getByRole("link", { name: "去挑包包" });

test("each theme recolours the interface, stays readable and is remembered", async ({ page }) => {
  await page.goto("/");
  for (const { name, accent } of THEMES.toReversed()) {
    await page.getByRole("button", { name: "主题" }).click();
    await swatch(page, name).click();
    await expect(mainButton(page)).toHaveCSS("background-color", accent);
    await page.keyboard.press("Escape");
    await expect(swatch(page, name)).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page }).exclude('[aria-hidden="true"]').analyze();
    expect(
      violations.map(({ id }) => id),
      name,
    ).toEqual([]);
    await page.reload();
    await expect(mainButton(page)).toHaveCSS("background-color", accent);
  }
});

test("marks on the canvas follow the theme", async ({ page }) => {
  await page.goto("/design/layout");
  await page.getByRole("button", { name: /富士拍立得横排 2×2/ }).click();
  await page.getByRole("button", { name: "主题" }).click();
  await swatch(page, "薄荷绿").click();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "下一步" }).click();
  // The middle of the first empty slot.
  await expect
    .poll(() =>
      page
        .locator("main canvas")
        .first()
        .evaluate((element) => {
          const canvas = element as HTMLCanvasElement;
          const pixel = canvas
            .getContext("2d")
            ?.getImageData(canvas.width * 0.3, canvas.height * 0.35, 1, 1).data;
          return pixel && (pixel[1] ?? 0) > (pixel[0] ?? 0);
        }),
    )
    .toBe(true);
});

test("on a phone the themes are in the menu", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await page.getByRole("button", { name: "打开菜单" }).click();
  await swatch(page, "天空蓝").click();
  await expect(mainButton(page)).toHaveCSS("background-color", "rgb(100, 191, 252)");
  await expect(page.getByRole("radio", { name: "天空蓝" })).toBeChecked();
});

for (const width of [768, 1024, 1100, 1280]) {
  test(`the header has room for everything at ${width} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/design/configure");
    await page.getByRole("button", { name: "#2E3F63" }).click();
    await expect(page.getByText("草稿已保存")).toBeVisible();
    const items = page.getByRole("banner").locator("a, button, p").filter({ visible: true });
    const boxes = await items.evaluateAll((elements) =>
      elements.map((element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return { name: element.textContent, left, right, top, bottom };
      }),
    );
    const status = await page.getByRole("status", { name: "保存状态" }).boundingBox();
    expect(status?.height, "the save status stays on one line").toBeLessThan(30);
    for (const [index, box] of boxes.entries()) {
      expect(box.right, `${box.name} ends inside the screen`).toBeLessThanOrEqual(width);
      for (const other of boxes.slice(index + 1)) {
        const overlaps =
          Math.min(box.right, other.right) - Math.max(box.left, other.left) > 1 &&
          Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 1;
        expect(overlaps, `${box.name} overlaps ${other.name}`).toBe(false);
      }
    }
  });
}
