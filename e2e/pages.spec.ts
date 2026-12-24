import { expect, test } from "@playwright/test";

test("the library shows real sizes and what fits the chosen bag", async ({ page }) => {
  await page.goto("/library");
  await expect(page.getByRole("listitem").filter({ hasText: "54 × 86 mm" })).toBeVisible();
  await page.getByText("吧唧", { exact: true }).click();
  await expect(page.getByText("54 × 86 mm")).toHaveCount(0);
  const badge = page.getByRole("listitem").filter({ hasText: "58mm 吧唧" });
  await expect(badge).toContainText("最多 12 个");
  await page.getByLabel("放进").selectOption({ label: "丝带痛 L" });
  await expect(badge).toContainText("最多 24 个");
});

test("help answers open on request", async ({ page }) => {
  await page.goto("/help");
  const answer = page.getByText("不会。图片只留在你的浏览器里。");
  await expect(answer).toBeHidden();
  await page.getByText("图片会传到网上吗？").click();
  await expect(answer).toBeVisible();
});

test("everything stored can be deleted after a confirmation", async ({ page }) => {
  await page.goto("/design/configure");
  await page.getByRole("button", { name: "#2E3F63" }).click();
  await page.getByRole("button", { name: "收进我的设计" }).click();
  await page.getByRole("button", { name: "收好" }).click();
  await expect(page.getByRole("status", { name: "保存状态" })).toHaveText("已保存");
  await page.getByRole("link", { name: "设置" }).click();
  await page.getByRole("button", { name: "清空所有数据" }).click();
  await page.getByRole("button", { name: "取消" }).click();
  await page.getByRole("button", { name: "清空所有数据" }).click();
  await page.getByRole("button", { name: "全部清空" }).click();
  await expect(page.getByText("都清空了。")).toBeVisible();
  await page.goto("/designs");
  await expect(page.getByText("这里还空空的")).toBeVisible();
  await page.goto("/design/configure");
  await expect(page.getByRole("button", { name: "#2E3F63" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});

test("a second tab follows the first instead of overwriting it", async ({ page, context }) => {
  await page.goto("/design/configure");
  const second = await context.newPage();
  await second.goto("/design/configure");
  const navy = { name: "#2E3F63" };
  const rose = { name: "#A34F63" };
  await expect(second.getByRole("button", navy)).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("button", navy).click();
  await expect(second.getByRole("button", navy)).toHaveAttribute("aria-pressed", "true");
  await second.getByRole("button", rose).click();
  await expect(page.getByRole("button", rose)).toHaveAttribute("aria-pressed", "true");
});

test("the application still works when the browser stores nothing", async ({ page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException("Denied", "SecurityError");
    };
  });
  await page.goto("/design/configure");
  await expect(page.getByRole("alert")).toContainText("浏览器现在存不了东西");
  const navy = page.getByRole("button", { name: "#2E3F63" });
  await navy.click();
  await expect(navy).toHaveAttribute("aria-pressed", "true");
});

test("only the home page ends with the maker's name and a link to the source code", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("© 2026 Ruka");
  await expect(footer.getByRole("link", { name: "在 GitHub 上看源代码" })).toHaveAttribute(
    "href",
    "https://github.com/Haru-Tachibana/Project-ItaLab",
  );
  await page.getByRole("link", { name: "去挑包包" }).click();
  await expect(page).toHaveURL("/design");
  await expect(footer).toHaveCount(0);
});
