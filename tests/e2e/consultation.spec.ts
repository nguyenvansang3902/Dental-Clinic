import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import original from "../../src/i18n/original.json" with { type: "json" };

test("Cẩm nang • cả tám chủ đề trả lời tại chỗ, không đưa triệu chứng lên URL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 840 });
  await page.goto("/vi");
  await page.getByRole("link", { name: "Xem cẩm nang" }).click();
  const chapter = page.locator("#chapter");
  for (const topic of original.guide.topics) {
    const option = page.getByRole("button", { name: topic.name, exact: true });
    await option.focus();
    await option.press("Enter");
    await expect(option).toHaveAttribute("aria-pressed", "true");
    await expect(
      chapter.getByRole("heading", { name: topic.name }),
    ).toBeVisible();
    for (const text of [topic.sign, topic.care, topic.visit])
      await expect(chapter).toContainText(text);
    await expect(
      chapter.getByRole("link", { name: "Đặt lịch" }),
    ).toHaveAttribute("href", "/vi/dat-lich?chon=" + topic.choice);
    await expect(page).toHaveURL("/vi#kien-thuc");
  }
  await expect(page.locator("main .lucide-arrow-right")).toHaveCount(0);
  await chapter.locator("summary").click();
  await expect(chapter.locator("details a")).toHaveAttribute(
    "rel",
    /noreferrer/,
  );
});
test("Điện thoại • chủ đề, soạn câu hỏi mẫu, đưa vào lịch có chủ đích và xem giờ của bác sĩ chính", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/vi");
  const question = "Câu hỏi mẫu 1632";
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) posts.push(r.postData() ?? "");
  });
  await page.getByRole("button", { name: "Răng mọc lệch" }).click();
  await expect(page.locator("#chapter")).toBeFocused();
  const chat = page.locator(".quick button").last();
  await chat.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("textbox")).toHaveValue(
    original.guide.topics[3].question,
  );
  await expect(dialog).toContainText("Chưa có kết nối");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => v.id),
  ).toEqual([]);
  await dialog.getByRole("textbox").fill(question);
  await dialog.getByRole("button", { name: original.consult.save }).click();
  await expect(page).toHaveURL("/vi/dat-lich?chon=2");
  await expect(page.getByRole("radio").nth(2)).toBeChecked();
  await expect(page.locator(".attached-note")).toBeVisible();
  await page.getByRole("button", { name: "Chọn giờ", exact: true }).click();
  await expect(page.locator(".fortnight button")).toHaveCount(14);
  await expect(page.locator("main select")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(
    /Bác sĩ phụ|Phòng khám sắp xếp/,
  );
  await expect(page.locator(".with-doctor")).toContainText("Văn Thành Lâm");
  await page
    .getByRole("button", { name: "Giờ trống sớm nhất", exact: true })
    .click();
  await expect(page.locator("#note")).toHaveValue(question);
  await page.locator("#note").fill("Ghi chú mới");
  await chat.click();
  await expect(dialog.getByRole("textbox")).toHaveValue("Ghi chú mới");
  await page.keyboard.press("Escape");
  await expect(chat).toBeFocused();
  await expect(page.locator("#note")).toHaveValue("Ghi chú mới");
  expect(
    posts.some((s) => s.includes(question) || s.includes("Ghi chú mới")),
  ).toBe(false);
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain(question);
  await page.reload();
  await expect(page.locator(".attached-note")).toHaveCount(0);
});
