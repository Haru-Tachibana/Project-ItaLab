import { expect, test, type Page } from "@playwright/test";
import { previewPixels, ROUTES } from "./helpers";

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

test("a visitor chooses a bag and customises it", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "去挑包包" }).click();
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
  await expect(page.getByRole("button", { name: "选择 丝带痛 L" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(errors).toEqual([]);
});

test("the bows of the large-window bag can be recoloured and left off", async ({ page }) => {
  await page.goto("/design");
  await page.getByRole("button", { name: "选择 大肠痛 S" }).click();
  await expect(page.getByText("肩带", { exact: true })).toHaveCount(0);
  await page.getByText("蝴蝶结", { exact: true }).click();
  const withoutBow = page.getByRole("button", { name: "无蝴蝶结" });
  const matching = page.getByRole("button", { name: "和包身同色" });
  await expect(matching).toHaveAttribute("aria-pressed", "true");

  const original = await previewPixels(page);
  await withoutBow.click();
  await expect(withoutBow).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => previewPixels(page)).not.toBe(original);
  await page.getByRole("button", { name: "#A34F63" }).click();
  await expect(withoutBow).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => previewPixels(page)).not.toBe(original);
  await matching.click();
  await expect.poll(() => previewPixels(page)).toBe(original);
});

test("ribbons follow the bag, and their bows have no colour of their own", async ({ page }) => {
  await page.goto("/design");
  await page.getByRole("button", { name: "选择 丝带痛 S" }).click();
  await expect(page.getByText("蝴蝶结", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "灰色 #8E8B94" }).click();
  await page.getByText("丝带", { exact: true }).click();
  await expect(page.getByRole("textbox", { name: "色值" })).toHaveValue("#8E8B94");
});

const WIDTHS = { "zh-CN": [320, 375, 768, 1024], "en-GB": [320, 768], ja: [320, 768] };

for (const [locale, widths] of Object.entries(WIDTHS)) {
  test.describe(`in ${locale}`, () => {
    test.use({ locale });

    for (const width of widths) {
      test(`every route fits a screen ${width} pixels wide`, async ({ page }) => {
        const errors = collectErrors(page);
        await page.setViewportSize({ width, height: 740 });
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
    }
  });
}
