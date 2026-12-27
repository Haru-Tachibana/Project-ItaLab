import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { createPicture, ROUTES } from "./helpers";

async function expectNoViolations(page: Page, place: string) {
  // Hidden elements are decoration, which needs no contrast. Axe would check them all the same.
  const { violations } = await new AxeBuilder({ page }).exclude('[aria-hidden="true"]').analyze();
  const summary = violations.map(({ id, nodes }) => ({
    id,
    targets: nodes.map((node) => `${node.target.join(" ")}: ${node.failureSummary ?? ""}`),
  }));
  expect.soft(summary, place).toEqual([]);
}

// Colours halfway through a transition would be measured otherwise.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const WIDTHS = { "zh-CN": [375, 1280], "en-GB": [375], ja: [1280] };

for (const [locale, widths] of Object.entries(WIDTHS)) {
  test.describe(`in ${locale}`, () => {
    test.use({ locale });

    for (const width of widths) {
      for (const route of ROUTES) {
        test(`${route} passes the accessibility rules at ${width} pixels`, async ({ page }) => {
          await page.setViewportSize({ width, height: 800 });
          await page.goto(route);
          await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          await expectNoViolations(page, route);
        });
      }
    }
  });
}

test("windows and a filled design pass the accessibility rules", async ({ page }) => {
  await page.goto("/design/layout");
  await page.getByRole("button", { name: /富士拍立得横排 2×2/ }).click();
  await page.getByRole("link", { name: "下一步" }).click();
  await page
    .locator('input[type="file"]')
    .setInputFiles(await createPicture(page, "a.png", ["#CC2244", "#2244CC"]));
  await expect(page.getByRole("dialog")).toBeVisible();
  await expectNoViolations(page, "crop window");
  await page.getByRole("button", { name: "确定" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expectNoViolations(page, "filled layout");
  await page.goto("/settings");
  await page.getByRole("button", { name: "清空所有数据" }).click();
  await expectNoViolations(page, "confirmation");
});
