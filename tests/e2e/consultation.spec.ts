import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import original from "../../src/i18n/original.json" with { type: "json" };

for (const width of [360, 768, 1280]) {
  test(`Trang chủ • một cụm tư vấn và đặt lịch suốt trang ở ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/vi");
    const chat = page.getByRole("button", { name: /^Chat( tư vấn)?$/ });
    const book = page.getByRole("link", { name: "Đặt lịch", exact: true });
    await expect(chat).toHaveCount(1);
    await expect(book).toHaveCount(1);
    await expect(
      page.getByRole("button", { name: "Hỏi về chi phí" }),
    ).toHaveCount(0);
    await expect(book).toHaveAttribute("href", "/vi/dat-lich");
    const first = await book.elementHandle();
    for (const section of [
      ".welcome",
      "#kien-thuc",
      "#bac-si",
      "#bang-gia",
      "#lien-he",
      ".welcome",
    ]) {
      await page.locator(section).evaluate((el) => el.scrollIntoView());
      await expect(chat).toBeInViewport({ ratio: 1 });
      await expect(book).toBeInViewport({ ratio: 1 });
      expect(
        await book.evaluate((el, original) => el === original, first),
      ).toBe(true);
      if ((section === "#bac-si" || section === "#lien-he") && width >= 640) {
        await page.locator(".contact-strip .logo").click();
        await expect(page.locator(".mast")).toBeInViewport({ ratio: 1 });
      }
    }
    await page.getByRole("button", { name: "Răng mọc lệch" }).click();
    await expect(book).toHaveAttribute("href", "/vi/dat-lich?chon=2");
    await chat.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("textbox")).toHaveValue(
      original.guide.topics[3].question,
    );
    await dialog.getByRole("button", { name: "Chi phí", exact: true }).click();
    await expect(dialog.getByRole("textbox")).toHaveValue(
      original.consult.requests[1],
    );
    await dialog.getByRole("textbox").fill("Câu hỏi mẫu đang viết");
    await page.keyboard.press("Escape");
    await expect(chat).toBeFocused();
    await chat.click();
    await expect(dialog.getByRole("textbox")).toHaveValue(
      "Câu hỏi mẫu đang viết",
    );
    await page.keyboard.press("Escape");
    await book.click();
    await expect(page.getByRole("radio").nth(2)).toBeChecked();
    await expect(page.locator(".attached-note")).toHaveCount(0);
  });
}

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
      page.getByRole("link", { name: "Đặt lịch", exact: true }),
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
  await expect(dialog).toContainText(
    "Tư vấn qua chat không thay thế cho khám trực tiếp.",
  );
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
