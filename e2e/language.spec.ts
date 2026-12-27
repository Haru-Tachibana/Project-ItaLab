import { expect, test } from "@playwright/test";

test("a design keeps going when the language changes, and the choice is remembered", async ({
  page,
}) => {
  await page.goto("/design/configure");
  await page.getByRole("button", { name: "#2E3F63" }).click();
  await page.getByRole("button", { name: "语言: 简体中文" }).click();
  await page.getByText("English", { exact: true }).filter({ visible: true }).click();

  await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  await expect(page.getByRole("link", { name: "My designs" })).toBeVisible();
  const navy = page.getByRole("button", { name: "Navy #2E3F63" });
  await expect(navy).toHaveAttribute("aria-pressed", "true");

  const fontOf = (name: string) =>
    page
      .getByText(name, { exact: true })
      .evaluate((element) => getComputedStyle(element).fontFamily);
  expect(await fontOf("Italab")).toContain("Sour Gummy");
  expect(await fontOf("Style your bag")).toContain("Sour Gummy");

  await page.getByText("日本語", { exact: true }).filter({ visible: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.getByRole("button", { name: "#2E3F63" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("phones offer the languages in the menu", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.getByRole("button", { name: "打开菜单" }).click();
  await page.getByText("English", { exact: true }).filter({ visible: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
});

for (const [locale, expected] of [
  ["zh-TW", "zh-CN"],
  ["en-US", "en-GB"],
  ["ja-JP", "ja"],
  ["fr-FR", "en-GB"],
] as const) {
  test.describe(`a first visit with a browser in ${locale}`, () => {
    test.use({ locale });

    test(`starts in ${expected}`, async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("lang", expected);
    });
  });
}
