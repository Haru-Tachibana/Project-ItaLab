import { expect, test, type Page } from "@playwright/test";

const ROUTES = [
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

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  return errors;
}

function previewPixels(page: Page): Promise<string> {
  return page
    .getByRole("img", { name: /包包预览/ })
    .locator("canvas")
    .evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
}

test("a visitor chooses a bag and customises it", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "开始设计" }).click();
  await page.getByRole("button", { name: "选择 丝带痛 L" }).click();
  await expect(page).toHaveURL("/design/configure");
  await expect(page.getByRole("img", { name: "包包预览: 丝带痛 L" })).toBeVisible();

  const original = await previewPixels(page);
  await page.getByRole("button", { name: "#2E3F63" }).click();
  await expect.poll(() => previewPixels(page)).not.toBe(original);
  await page.getByRole("button", { name: "撤销" }).click();
  await expect.poll(() => previewPixels(page)).toBe(original);

  await page.getByText("爱心", { exact: true }).click();
  await expect.poll(() => previewPixels(page)).not.toBe(original);
  await page.getByRole("button", { name: "恢复默认外观" }).click();
  await expect.poll(() => previewPixels(page)).toBe(original);

  await page.getByRole("link", { name: "上一步" }).click();
  await expect(page.getByText("当前选择")).toBeVisible();
  expect(errors).toEqual([]);
});

test("every route renders on a phone without sideways scrolling", async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 375, height: 740 });
  for (const route of ROUTES) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
