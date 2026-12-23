import { expect, test } from "@playwright/test";

const NARROWEST_PHONE = { width: 320, height: 640 };
const MINIMUM_TAP_SIZE_PX = 40;

test.use({ viewport: NARROWEST_PHONE, hasTouch: true });

test("the menu opens, closes and leads to other pages", async ({ page }) => {
  await page.goto("/design");
  const library = page.getByRole("link", { name: "周边图鉴" });
  const open = page.getByRole("button", { name: "打开菜单" });
  await expect(library).toBeHidden();

  await open.tap();
  await expect(library).toBeVisible();
  await expect(page.getByRole("button", { name: "关闭菜单" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(library).toBeHidden();
  await expect(open).toBeFocused();

  await open.tap();
  await page.getByRole("heading", { name: "选择包型" }).tap({ position: { x: 5, y: 5 } });
  await expect(library).toBeHidden();

  await open.tap();
  await library.tap();
  await expect(page).toHaveURL(/\/library$/);
  await expect(library).toBeHidden();
});

test("the header fits the narrowest phone with every step in view", async ({ page }) => {
  await page.goto("/design/configure");
  await page.getByRole("button", { name: "#F0C9D2" }).click();
  await expect(page.getByText("草稿已保存")).toBeVisible();

  await page.evaluate(() => window.scrollTo(0, 0));
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  const steps = page.getByRole("navigation", { name: "设计步骤" }).getByRole("link");
  await expect(steps).toHaveCount(7);
  for (const step of await steps.all()) {
    await expect(step).toBeInViewport({ ratio: 1 });
    const box = await step.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(MINIMUM_TAP_SIZE_PX);
  }
  const header = await page.getByRole("banner").boundingBox();
  expect(header?.height).toBeLessThan(120);
});
