import { enterContact } from "./contact";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import vi from "../../src/i18n/vi.json" with { type: "json" };
import en from "../../src/i18n/en.json" with { type: "json" };
import zh from "../../src/i18n/zh.json" with { type: "json" };
const labels = { vi, en, zh };
const locales = ["vi", "en", "zh"] as const;
const language = { vi: "vi", en: "en-US", zh: "zh-CN" };
const flags = { vi: "vn", en: "us", zh: "cn" };
import { mkdir } from "node:fs/promises";
import { loginSample } from "./fixture";
const path = "docs/gd3";
async function detail(page: Page, id: string) {
  if (process.env.VTS_CAPTURE_GD2 !== "yes") return;
  await mkdir(path, { recursive: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  const screen = page.viewportSize()!;
  if (id !== "ngon-ngu") {
    const height = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    await page.setViewportSize({ width: screen.width, height });
  }
  await page.screenshot({
    path: path + "/" + id + ".png",
    animations: "disabled",
  });
  await page.setViewportSize(screen);
}
const routes = [
  ["trang-chu", "/vi"],
  ["dat-lich", "/vi/dat-lich"],
  ["hom-nay", "/quan-tri"],
];
async function ready(page: Page) {
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode()));
  });
  await expect(page.locator("h1")).toBeVisible();
}
async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const problems = violations
    .filter((v) => v.impact === "critical" || v.impact === "serious")
    .map((v) => [v.id, v.nodes.map((n) => n.target)]);
  expect(problems).toEqual([]);
}
async function layout(page: Page) {
  const result = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    targets: [
      ...document.querySelectorAll(
        "a,button,select,input:not([type=radio],[type=checkbox]),.tick,.needs-choice label",
      ),
    ]
      .filter((e) => {
        const box = e.getBoundingClientRect();
        return (
          box.width > 0 &&
          box.height > 0 &&
          (box.height < 43.9 || box.width < 43.9)
        );
      })
      .map((e) => e.outerHTML.slice(0, 85)),
  }));
  expect(result).toEqual({ overflow: false, targets: [] });
}
for (const [name, route] of routes)
  for (const width of [360, 768, 1280]) {
    test(name + " • " + width, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize({ width, height: width === 360 ? 800 : 960 });
      if (route === "/quan-tri") await loginSample(page.request);
      const r = await page.goto(route);
      expect(r?.status()).toBe(200);
      expect(r?.headers()["content-security-policy"]).toContain(
        "frame-ancestors 'none'",
      );
      await ready(page);
      await layout(page);
      await audit(page);
      expect(errors).toEqual([]);
      if (process.env.VTS_CAPTURE_GD2 === "yes") {
        await mkdir(path, { recursive: true });
        if (width === 360) {
          await page.screenshot({ path: path + "/" + name + "-man-hinh.png" });
          // Show the fixed nav at the bottom of a tall viewport, avoiding an obscured paragraph.
          const height = await page.evaluate(
            () => document.documentElement.scrollHeight,
          );
          await page.setViewportSize({ width, height });
        }
        await page.screenshot({
          path: path + "/" + name + "-" + width + ".png",
          fullPage: true,
          animations: "disabled",
        });
      }
    });
  }
test("Co giãn ở các khoảng giữa và phóng chữ", async ({ page }) => {
  for (const [, route] of routes) {
    if (route === "/quan-tri") await loginSample(page.request);
    await page.goto(route);
    await ready(page);
    for (const width of [320, 390, 640, 760, 960, 1140, 1440]) {
      await page.setViewportSize({ width, height: 880 });
      await layout(page);
    }
    await page.setViewportSize({ width: 360, height: 800 });
    await page.evaluate(
      () => (document.documentElement.style.fontSize = "125%"),
    );
    await layout(page);
  }
});
test("Bàn phím, ngôn ngữ, cờ, fallback, phông chữ và liên kết", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/vi/dat-lich");
  await ready(page);
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  for (const l of ["en", "zh", "vi"] as const) {
    const btn = page.locator("header .language");
    await btn.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    for (const lang of locales)
      await expect(
        menu.locator('img[src="/' + flags[lang] + '.svg"]'),
      ).toBeVisible();
    const item = menu.getByRole("menuitem", {
      name: labels[l].lang,
      exact: true,
    });
    await page.keyboard.press("Home");
    await expect(menu.getByRole("menuitem").first()).toBeFocused();
    for (let n = 0; n < locales.indexOf(l); n++) {
      await page.keyboard.press("ArrowDown");
      await expect(menu.getByRole("menuitem").nth(n + 1)).toBeFocused();
    }
    await expect(item).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/" + l + "/dat-lich");
    await ready(page);
    await expect(page.locator("html")).toHaveAttribute("lang", language[l]);
    await expect(
      page.locator('link[hreflang="' + language[l] + '"]'),
    ).toHaveAttribute("href", new RegExp("/" + l + "/dat-lich$"));
    await expect(page.locator("h1")).toHaveText("Bạn cần khám gì?");
    if (l !== "vi")
      await expect(page.locator(".translation")).toHaveText(labels[l].notice);
    if (l === "zh")
      await expect(page.locator(".translation")).toHaveCSS(
        "font-family",
        /Noto Sans SC/,
      );
    await layout(page);
    await audit(page);
  }
});
test("Điện thoại • đặt mẫu, lỗi cạnh ô, quay lại và đồng ý tự nguyện", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const posted: string[] = [];
  page.on("request", (r) => {
    if (
      r.method() !== "GET" &&
      !r.url().includes("/_next") &&
      !r.url().includes("/__next")
    )
      posted.push(r.url());
  });
  await page.goto("/vi");
  await ready(page);
  await page.locator(".quick a").click();
  await expect(page).toHaveURL("/vi/dat-lich");
  // Preserve the offline GĐ2 fixture independently of the connected GĐ4 calendar.
  await page.goto("/vi/dat-lich?mau=gd2");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Chọn giờ").click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Hãy chọn một nhu cầu để tiếp tục.",
  );
  await page.getByText("Tôi chưa rõ, cần khám", { exact: true }).click();
  await button("Chọn giờ").click();
  await page.locator(".dates button").nth(2).click();
  await expect(page.getByText(/Ngày này đã hết/)).toBeVisible();
  await expect(page.locator(".dates button").nth(2)).toBeFocused();
  await audit(page);
  await detail(page, "het-gio");
  await button("Tuần sau").click();
  await button("Giờ trống sớm nhất").click();
  await page.locator("#name").fill("Khách Mẫu");
  await button("Xem lại").click();
  await expect(page.locator("#mobile-error")).toHaveText(
    "Vui lòng nhập số điện thoại.",
  );
  await expect(page.locator("#mobile")).toBeFocused();
  await expect(page.locator("#name")).toHaveValue("Khách Mẫu");
  await detail(page, "loi-nhap");
  await page.locator("#mobile").fill("   ");
  await button("Xem lại").click();
  await expect(page.locator("#mobile-error")).toHaveText(
    "Vui lòng nhập số điện thoại.",
  );
  await page.locator("#mobile").fill("012");
  await button("Xem lại").click();
  await expect(page.locator("#mobile-error")).toHaveText(
    "Vui lòng kiểm tra lại số điện thoại.",
  );
  await page.locator("#mobile").fill("+1");
  await button("Xem lại").click();
  await expect(page.locator("#mobile-error")).toContainText("số quốc tế");
  await page.locator("#mobile").fill("+1 202-555-0100");
  await button("Xem lại").click();
  await expect(button("Gửi yêu cầu")).toBeDisabled();
  await button("Sửa thông tin").click();
  await enterContact(page);
  await button("Đổi giờ").click();
  await button("Giờ trống sớm nhất").click();
  await expect(page.locator("#email")).toHaveValue("mau@example.invalid");
  await layout(page);
  await audit(page);
  await button("Xem lại").click();
  await expect(page.getByRole("checkbox")).toHaveCount(1);
  await expect(page.locator(":checked")).toHaveCount(0);
  await audit(page);
  await detail(page, "dong-y");
  await expect(button("Gửi yêu cầu")).toBeDisabled();
  await button("Chính sách dữ liệu").click();
  await expect(page.getByRole("dialog")).not.toContainText(
    "bản có giá trị áp dụng",
  );
  await page.keyboard.press("Escape");
  await page.locator("#processing").check();
  await expect(button("Gửi yêu cầu")).toBeEnabled();
  await page.locator(".quick button").last().click();
  await page.getByRole("dialog").getByRole("textbox").fill("Ghi chú thử");
  await button("Thêm vào ghi chú đặt lịch").click();
  await expect(button("Gửi yêu cầu")).toBeDisabled();
  await expect(page.locator("#processing")).not.toBeChecked();
  await page.locator("#processing").check();
  await page.locator("#processing").uncheck();
  await expect(button("Gửi yêu cầu")).toBeDisabled();
  await page.locator("#processing").check();
  await button("Sửa thông tin").click();
  await button("Xem lại").click();
  await expect(button("Gửi yêu cầu")).toBeDisabled();
  await page.locator("#processing").check();
  await expect(page.locator(":checked")).toHaveCount(1);
  await button("Gửi yêu cầu").click();
  await expect(page.locator("h1")).toHaveText("Phòng khám sẽ xác nhận");
  await expect(page.getByText("VTS-M01")).toBeVisible();
  await detail(page, "bien-nhan");
  await layout(page);
  await audit(page);
  expect(posted).toEqual([]);
});
test("Hôm nay • xác nhận và báo khách là hai việc riêng", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await loginSample(page.request);
  await page.goto("/quan-tri?mau=gd2");
  await ready(page);
  await expect(page.locator("main")).toContainText("Khách A", {
    timeout: 1500,
  });
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByText("Cần báo khách", { exact: true })).toBeVisible();
  await detail(page, "bao-khach");
  await page.getByRole("button", { name: "Đã báo khách" }).click();
  await expect(page.getByText("Đã xử lý", { exact: true })).toBeVisible();
  await page.locator(".duty").click();
  await page.getByRole("menuitemradio", { name: "Ngoài giờ" }).click();
  await expect(page.locator(".duty")).toContainText("Ngoài giờ");
  await page.goto("/quan-tri?mau=trong");
  await expect(page.getByText("Chưa có việc cần xử lý")).toBeVisible();
  await detail(page, "lich-trong");
  await audit(page);
});
test("Trang chủ tiếng Anh và Trung giữ cảnh báo, giao diện và cờ đúng", async ({
  page,
}) => {
  for (const l of ["en", "zh"] as const) {
    await page.goto("/" + l);
    await ready(page);
    await expect(page.locator("html")).toHaveAttribute("lang", language[l]);
    await expect(page.locator(".translation")).toHaveText(labels[l].notice);
    await expect(page.locator("header .language img")).toHaveAttribute(
      "src",
      "/" + flags[l] + ".svg",
    );
    await audit(page);
    await layout(page);
  }
});
test("Bộ chọn quốc kỳ và phần người giám hộ", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/vi/dat-lich?chon=1&mau=gd2");
  await ready(page);
  await page.locator("header .language").click();
  await expect(page.getByRole("menu")).toBeVisible();
  await ready(page);
  await detail(page, "ngon-ngu");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Chọn giờ", exact: true }).click();
  await page.getByRole("button", { name: "09:00" }).click();
  await enterContact(page);
  await page.getByText("Đặt cho người thân hoặc trẻ em").click();
  await page.getByText("Người khám là trẻ em").click();
  await page.getByText("Xem lại", { exact: true }).click();
  await expect(page.locator("#guardian")).toBeFocused();
  await expect(page.locator("#relation-error")).toBeVisible();
  await layout(page);
  await audit(page);
});
test("Menu khách, hộp chat, FAQ và giảm chuyển động", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/vi");
  await ready(page);
  await expect(page.locator("header")).not.toContainText(
    /Đang tải|Ngoài giờ|Trong ca|Lỗi nhập|Hết giờ|Rỗng/,
  );
  await page.locator(".burger").click();
  await page.getByRole("dialog").getByText("Kiến thức").click();
  await page.getByText("Chưa rõ dịch vụ thì đặt thế nào?").click();
  await expect(page.getByText(/ở bước đầu tiên/)).toBeVisible();
  const chat = page.locator(".quick button").last();
  await chat.click();
  await expect(page.getByRole("dialog")).toContainText(
    "Tư vấn qua chat không thay thế cho khám trực tiếp.",
  );
  await page.keyboard.press("Escape");
  await expect(chat).toBeFocused();
  await expect(page.locator(".quick a")).toHaveCSS("transition-duration", "0s");
});
