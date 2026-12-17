import { enterContact } from "./contact";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { loginSample } from "./fixture";
import { chatDb, calendarDb } from "../../src/auth/db";
import { dateKey } from "../../src/booking/rules";
import original from "../../src/i18n/original.json" with { type: "json" };
const btn = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const width = (p: Page, width: number) =>
  p.setViewportSize({ width, height: width === 360 ? 800 : 960 });
async function capture(p: Page, label: string, widths = [360, 768, 1280]) {
  for (const w of widths) {
    await width(p, w);
    await p.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
    });
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (process.env.VTS_CAPTURE_GD5 === "yes") {
      if (label.startsWith("hop"))
        await p
          .locator(".chat-grid")
          .evaluate((e) => e.scrollIntoView({ block: "center" }));
      await p.screenshot({
        path: "docs/gd5/" + label + "-" + w + ".png",
        animations: "disabled",
      });
    }
  }
}
async function axe(p: Page) {
  const { violations } = await new AxeBuilder({ page: p }).analyze();
  expect(
    violations
      .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
      .map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
}
test("GĐ5 • trao đổi, ảnh, ghi chú riêng, nối lại, đặt lịch từ hội thoại và đóng mở", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(115000);
  const desk = await browser.newContext({
    baseURL,
    locale: "vi-VN",
    reducedMotion: "reduce",
  });
  const staff = await desk.newPage();
  const errors: string[] = [];
  for (const p of [staff, page]) p.on("pageerror", (e) => errors.push(e.name));
  const clickChat = () => page.locator(".quick button").last().click();
  const input = page.getByRole("textbox", { name: "Tin nhắn của bạn" });
  const send = btn(page, "Gửi tin nhắn");
  const db = chatDb();
  try {
    await loginSample(desk.request, "OWNER");
    await staff.goto("/quan-tri");
    await staff.getByRole("button", { name: /^Hộp chat/ }).click();
    await staff.locator(".chat-toolbar .chat-shift").click();
    await staff.getByRole("radio", { name: "Đang trong ca điều trị" }).check();
    await btn(staff, "Lưu trạng thái").click();
    await width(page, 360);
    await page.goto("/vi");
    await clickChat();
    await expect(page.locator(".chat-shift")).toHaveText(
      original.live.treating,
    );
    await capture(page, "khach");
    await width(page, 360);
    await axe(page);
    await expect(send).toBeDisabled();
    const ownMessage = "Chi phí khám định kỳ là bao nhiêu?";
    await expect(page.getByRole("dialog").locator("textarea")).toHaveValue("");
    await page.getByRole("dialog").locator("textarea").fill(ownMessage);
    await expect(send).toBeEnabled();
    await expect(page.getByRole("dialog").getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByRole("dialog")).not.toContainText(
      /Bản thử|ảnh giả|Tôi đồng ý/,
    );
    const msg = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/chat") &&
        r.request().postDataJSON()?.action === "send",
    );
    await send.click();
    const response = await msg;
    expect(response.status()).toBe(200);
    const { id } = await response.json();
    const { conversation_id } = await db.message.findUniqueOrThrow({
      where: { id },
    });
    const row = staff.locator('.thread[data-id="' + conversation_id + '"]');
    await expect(row.locator(".chat-unread")).toHaveCount(1);
    await row.click();
    await expect(staff.getByRole("log")).toContainText(ownMessage);
    await expect(row.locator(".chat-unread")).toHaveCount(0);
    await staff.getByLabel("Nhãn", { exact: true }).selectOption("price");
    await btn(staff, "Ghi chú nội bộ").click();
    await staff.getByRole("textbox").fill("Chỉ bác sĩ thấy dòng này.");
    await btn(staff, "Lưu ghi chú").click();
    await expect(staff.getByRole("log")).toContainText(
      "Chỉ bác sĩ thấy dòng này.",
    );
    await btn(staff, "Trả lời khách").click();
    await expect(staff.getByRole("textbox")).toHaveValue("");
    await staff
      .getByRole("textbox")
      .fill("Chào bạn, bạn muốn khám vào buổi sáng hay buổi chiều?");
    await btn(staff, "Gắn liên kết").click();
    await btn(staff, "Bảng giá").click();
    await btn(staff, "Gửi tin nhắn").click();
    await expect(page.getByRole("log")).toContainText("Chào bạn");
    await expect(page.getByRole("log")).not.toContainText("Chỉ bác sĩ");
    await expect(page.getByRole("log").getByRole("link")).toHaveAttribute(
      "href",
      "/vi#bang-gia",
    );
    await page.context().setOffline(true);
    await input.fill("Buổi sáng được ạ.");
    await send.click();
    await expect(btn(page, "Gửi lại")).toBeVisible();
    await page.context().setOffline(false);
    await expect(staff.getByRole("log")).toContainText("Buổi sáng được ạ.");
    await expect(
      page.getByRole("log").getByText("Buổi sáng được ạ."),
    ).toHaveCount(1);
    await capture(page, "trao-doi");
    await page.reload();
    await clickChat();
    await expect(page.getByRole("log")).toContainText("Buổi sáng được ạ.");
    const file = await sharp({
      create: { width: 180, height: 120, channels: 3, background: "#20b8d0" },
    })
      .png()
      .toBuffer();
    await page
      .locator("input[type=file]")
      .setInputFiles({ name: "mau.png", mimeType: "image/png", buffer: file });
    await expect(btn(page, "Bỏ ảnh")).toBeVisible();
    await send.click();
    await btn(staff, "Xem ảnh lớn").click();
    await staff.keyboard.press("Escape");
    await btn(page, "Nhờ gọi lại").click();
    await page.locator("input[type=tel]").fill("0000000001");
    await page
      .locator("input[type=datetime-local]")
      .fill(dateKey(Date.now() + 86400000) + "T10:00");
    await send.click();
    await expect(staff.locator(".call-due")).toContainText("0000000001");
    await staff.getByRole("heading", { name: /^Khách / }).click();
    await staff.getByRole("log").evaluate((e) => {
      e.scrollTop = e.scrollHeight;
    });
    await capture(staff, "hop");
    await axe(staff);
    await btn(staff, "Tạo lịch").click();
    await expect(staff.getByLabel("Nguồn đặt lịch")).toHaveCount(0);
    await staff.getByRole("radio").nth(1).check();
    await btn(staff, "Chọn giờ").click();
    await expect(staff.locator("main select")).toHaveCount(0);
    await staff.locator('.fortnight button[data-empty="false"]').last().click();
    await staff.locator(".picks button").last().click();
    await expect(staff.locator("#mobile")).toHaveValue("0000000001");
    await enterContact(staff);
    await btn(staff, "Xem lại").click();
    await staff.locator("#processing").check();
    await btn(staff, "Gửi yêu cầu").click();
    await expect(staff.locator("h2.code")).toBeVisible();
    const booking = await calendarDb().appointment.findFirstOrThrow({
      where: { conversation_id },
      select: { code: true, source: true },
    });
    expect(booking.source).toBe("CHAT");
    await expect(page.locator(".chat-visit")).toContainText("Chờ xác nhận");
    await expect(page.locator(".chat-visit")).toContainText(booking.code);
    await btn(staff, "Về hộp chat").click();
    await btn(staff, "Đã gọi").click();
    await expect(staff.locator(".call-due")).toHaveCount(0);
    await btn(staff, "Đóng hội thoại").click();
    await expect(input).toHaveCount(0);
    await btn(staff, "Mở lại").click();
    await expect(input).toBeVisible();
    await staff.locator(".chat-toolbar .chat-shift").click();
    await staff.getByRole("radio", { name: "Ngoài giờ" }).check();
    await btn(staff, "Lưu trạng thái").click();
    await expect(page.locator(".chat-shift")).toContainText("Ngoài giờ");
    expect(errors).toEqual([]);
  } finally {
    await desk.close();
  }
});

test("GĐ5 • duyệt nguồn, cờ và mẫu vi/en/zh riêng, hẹn gọi không tự dịch", async ({
  page,
  browser,
  baseURL,
}) => {
  const desk = await browser.newContext({
    baseURL,
    locale: "vi-VN",
    reducedMotion: "reduce",
  });
  const staff = await desk.newPage();
  const k = randomUUID().slice(0, 4);
  async function approve(lang: string, text: string) {
    await btn(staff, "Duyệt câu trả lời").click();
    const dialog = staff.getByRole("dialog");
    await dialog.getByLabel("Chủ đề").selectOption("hours");
    await dialog
      .locator(".chat-languages button")
      .nth(["vi", "en", "zh"].indexOf(lang))
      .click();
    await dialog.getByRole("textbox").fill(text);
    await btn(staff, "Duyệt và lưu").click();
    await expect(dialog).not.toBeVisible();
  }
  try {
    await loginSample(desk.request, "OWNER");
    await staff.goto("/quan-tri");
    await staff.getByRole("button", { name: /^Hộp chat/ }).click();
    const responses = {
      vi: "Bạn muốn đi ngày nào?",
      en: "Which day would suit you?",
      zh: "您想哪一天来？",
    };
    for (const lang of ["vi", "en", "zh"] as const) {
      await approve(lang, responses[lang] + k);
      await width(page, lang === "en" ? 630 : 414);
      await page.goto("/" + lang);
      await page.locator(".quick button").last().click();
      await page.locator(".clinic-info summary").click();
      await page.getByRole("textbox").fill("Bản nháp riêng");
      await btn(page, "Giờ làm việc").click();
      await expect(page.getByRole("textbox")).toHaveValue("Bản nháp riêng");
      await expect(page.locator(".chat-answer")).toContainText(
        responses[lang] + k,
      );
      await axe(page);
    }
    const msg = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/chat") &&
        r.request().postDataJSON()?.action === "send",
    );
    await page.getByRole("textbox").fill("我想预约。");
    await expect(page.getByRole("dialog").getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByRole("dialog")).not.toContainText(
      /Bản thử|ảnh giả|Tôi đồng ý/,
    );
    await page.getByRole("textbox").press("Enter");
    const { id } = await (await msg).json();
    const { conversation_id } = await chatDb().message.findUniqueOrThrow({
      where: { id },
    });
    await staff.locator('.thread[data-id="' + conversation_id + '"]').click();
    await expect(staff.locator(".thread-head .flag img")).toHaveAttribute(
      "src",
      "/cn.svg",
    );
    await expect(staff.getByRole("log")).toContainText("我想预约。");
    await btn(staff, "Câu trả lời mẫu").click();
    await staff
      .locator(".reply-chips")
      .getByRole("button", { name: "Giờ làm việc" })
      .click();
    await expect(staff.getByRole("textbox")).toHaveValue(responses.zh + k);
    await btn(staff, "Gắn liên kết").click();
    await btn(staff, "Mời khách hẹn giờ gọi lại").click();
    await btn(staff, "Gửi tin nhắn").click();
    await page
      .getByRole("log")
      .getByRole("button", { name: "Nhờ gọi lại" })
      .click();
    await expect(page.locator("input[type=tel]")).toBeVisible();
    await approve("vi", "");
    await expect
      .poll(
        async () =>
          (
            (
              await chatDb().setting.findUniqueOrThrow({
                where: { name: "chat" },
              })
            ).value as { answers: { hours: { zh?: string } } }
          ).answers.hours.zh,
      )
      .toBeUndefined();
  } finally {
    await desk.close();
  }
});
