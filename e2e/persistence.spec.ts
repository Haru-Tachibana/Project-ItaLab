import { expect, test, type Page } from "@playwright/test";
import { createPicture } from "./helpers";

const status = (page: Page) => page.getByRole("status", { name: "保存状态" });

async function addToLibrary(page: Page, name: string) {
  await page.getByRole("button", { name: "收进我的设计" }).click();
  await page.getByRole("textbox", { name: "名字" }).fill(name);
  await page.getByRole("button", { name: "收好", exact: true }).click();
}

test("a design with pictures survives a refresh and stays in the library", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/design/configure");
  await expect(status(page)).toHaveText("");
  await page.getByRole("button", { name: "#2E3F63" }).click();
  await page.getByRole("link", { name: "布局" }).click();
  await page.getByRole("button", { name: /富士拍立得横排 2×2/ }).click();
  await page.getByRole("link", { name: "下一步" }).click();
  await page
    .locator('input[type="file"]')
    .setInputFiles(await createPicture(page, "red.png", ["#CC2244", "#FFCCDD"]));
  await page.getByRole("button", { name: "确定" }).click();
  await expect(page.getByText("已放 4 / 4")).toBeVisible();
  await expect(status(page)).toHaveText("草稿已保存");

  await page.getByRole("link", { name: "外观" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "#2E3F63" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("link", { name: "周边", exact: true }).click();
  await expect(page.getByText("已放 4 / 4")).toBeVisible();
  await expect(page.getByRole("button", { name: "使用 red.png" }).locator("img")).toBeVisible();

  await addToLibrary(page, "生日痛包");
  await expect(status(page)).toHaveText("已保存");
  await page.getByRole("link", { name: "我的设计" }).click();
  const thumbnail = page.getByRole("img", { name: "生日痛包" }).locator("img");
  await expect(thumbnail).toBeVisible();
  await page.getByRole("link", { name: "查看 生日痛包" }).click();
  await expect(page.getByText("富士拍立得横排 2×2")).toBeVisible();
  await expect(page.getByText("1 张图片")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "生日痛包" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("designs can be renamed, copied, opened and deleted", async ({ page }) => {
  await page.goto("/design/configure");
  await page.getByRole("button", { name: "#2E3F63" }).click();
  await addToLibrary(page, "一号");
  await page.getByRole("link", { name: "我的设计" }).click();

  await page.getByRole("button", { name: "复制一份" }).click();
  await expect(page.getByRole("heading", { name: "一号 副本" })).toBeVisible();
  const copy = page.getByRole("article").filter({ hasText: "一号 副本" });
  await copy.getByRole("button", { name: "改名" }).click();
  await page.getByRole("textbox", { name: "名字" }).fill("二号");
  await page.getByRole("button", { name: "改好了" }).click();
  await expect(page.getByRole("heading", { name: "二号" })).toBeVisible();

  await page.getByRole("button", { name: "接着做 二号" }).click();
  await expect(page).toHaveURL("/design/configure");
  await page.getByRole("button", { name: "#7A2438" }).click();
  await expect(status(page)).toHaveText("已保存");
  await page.goto("/designs");
  await page.getByRole("button", { name: "接着做 一号" }).click();
  await expect(page.getByRole("button", { name: "#2E3F63" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("link", { name: "我的设计" }).click();
  const first = page.getByRole("article").filter({ hasText: "一号" });
  await first.getByRole("button", { name: "删除" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "取消" }).click();
  await expect(first).toBeVisible();
  await first.getByRole("button", { name: "删除" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "删除" }).click();
  await expect(first).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("an unsaved draft is offered a place before it is replaced", async ({ page }) => {
  await page.goto("/design/configure");
  await page.getByRole("button", { name: "#2E3F63" }).click();
  await page.getByRole("link", { name: "我的设计" }).click();
  await expect(page.getByText("手上这只还没收进来")).toBeVisible();
  await expect(page.getByText("这里还空空的")).toHaveCount(0);
  await page.getByRole("button", { name: "做一只新的" }).click();
  await page.getByRole("button", { name: "收好再换" }).click();
  await expect(page).toHaveURL("/design");
  await page.getByRole("link", { name: "我的设计" }).click();
  await expect(page.getByRole("heading", { name: "未命名痛包" })).toBeVisible();
  await expect(page.getByText("手上这只还没收进来")).toHaveCount(0);
});

test("a full disk is explained and saving can be tried again", async ({ page }) => {
  await page.goto("/design/configure");
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = () => {
      throw new DOMException("No space", "QuotaExceededError");
    };
    Object.assign(window, {
      freeSpace: () => {
        IDBObjectStore.prototype.put = original;
      },
    });
  });
  await page.getByRole("button", { name: "#2E3F63" }).click();
  await expect(page.getByRole("alert")).toContainText("空间满了");
  await expect(status(page)).toHaveText("没有存上");
  await page.evaluate(() => (window as unknown as { freeSpace: () => void }).freeSpace());
  await page.getByRole("button", { name: "再试一次" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(status(page)).toHaveText("草稿已保存");
});

test("a change made just before a refresh is kept", async ({ page }) => {
  await page.goto("/design/configure");
  const navy = page.getByRole("button", { name: "#2E3F63" });
  await navy.click();
  await page.reload();
  await expect(navy).toHaveAttribute("aria-pressed", "true");
  await expect(status(page)).toHaveText("草稿已保存");
});
