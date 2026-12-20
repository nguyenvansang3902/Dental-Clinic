import { enterContact } from "./contact";
import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { loginSample } from "./fixture";
import { mkdir, readFile } from "node:fs/promises";
import {
  dateKey,
  day,
  midnight,
  unit,
  type Availability,
} from "../../src/booking/rules";
import { catalog } from "../../src/booking/calendar";
import { calendarDb } from "../../src/auth/db";
import { randomUUID, randomInt } from "node:crypto";
import type { Desk } from "../../src/booking/desk";
const baseURL = "http://127.0.0.1:3107";
async function post(req: APIRequestContext, data: unknown) {
  const { csrf } = await (await req.get("/api/quan-tri")).json();
  return req.post("/api/lich", {
    data,
    headers: { origin: baseURL, "x-vts-csrf": csrf },
  });
}
async function check(page: Page, label: string, widths = [360, 768, 1280]) {
  const old = page.viewportSize()!;
  for (const width of widths) {
    await page.setViewportSize({ width, height: 880 });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const problems = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          "button,a,input:not([type=radio],[type=checkbox],[tabindex='-1']),select,.tick,.needs-choice label",
        ),
      )
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return (
            r.width > 0 && r.height > 0 && (r.width < 43.9 || r.height < 43.9)
          );
        })
        .map((x) => x.tagName + "." + x.className),
    );
    expect(problems, label + " " + width).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      label + " " + width,
    ).toBe(true);
    if (
      (process.env.VTS_CAPTURE_GD4 === "yes" ||
        process.env.VTS_CAPTURE_GD4?.split(",").includes(label)) &&
      [360, 768, 1280].includes(width)
    ) {
      await mkdir("docs/gd4", { recursive: true });
      await page.evaluate(() => window.scrollTo(0, 0));
      const height = await page.evaluate(
        () => document.documentElement.scrollHeight,
      );
      if (width === 360 && !(await page.getByRole("dialog").count()))
        await page.setViewportSize({ width, height });
      await page.screenshot({
        path: "docs/gd4/" + label + "-" + width + ".png",
        fullPage: !(await page.getByRole("dialog").count()),
        animations: "disabled",
      });
    }
  }
  await page.setViewportSize(old);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations
      .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
      .map((v) => [v.id, v.nodes.map((n) => n.target)]),
    label,
  ).toEqual([]);
}
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
test("GĐ4 • điện thoại • khách đặt, bác sĩ phụ xác nhận, khách đổi, tiếp nhận, hoàn tất và nhắc tái khám", async ({
  page,
  browser,
}) => {
  test.setTimeout(140000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.name));
  await page.setViewportSize({ width: 360, height: 840 });
  await page.goto("/vi/dat-lich");
  await page.getByText("Tôi chưa rõ, cần khám", { exact: true }).click();
  await button(page, "Chọn giờ").click();
  await expect(page.locator(".fortnight button")).toHaveCount(14);
  await check(page, "chon-gio", [320, 360, 390, 640, 768, 960, 1280]);
  await button(page, "Giờ trống sớm nhất").click();
  await enterContact(page);
  await button(page, "Xem lại").click();
  await expect(page.locator(":checked")).toHaveCount(0);
  await expect(page.getByRole("checkbox")).toHaveCount(1);
  await expect(button(page, "Gửi yêu cầu")).toBeDisabled();
  await page.locator("#processing").check();
  await expect(button(page, "Gửi yêu cầu")).toBeEnabled();
  await button(page, "Gửi yêu cầu").click();
  const result = page.locator("h2.code");
  await expect(result).toBeVisible();
  const code = (await result.innerText()).trim();
  expect(code).toMatch(/^[A-HJ-NP-Z2-9]{3}(-[A-HJ-NP-Z2-9]{3}){2}$/);
  await check(page, "giu-cho");
  // Keep the user's clipboard intact. Capture exactly what the button copies.
  await page.evaluate(() => {
    let saved = "";
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          saved = text;
        },
        readText: async () => saved,
      },
    });
  });
  await button(page, "Sao chép mã").click();
  await expect(button(page, "Đã chép mã")).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(code);
  await button(page, "Mở trình đơn").click();
  await button(page, "Lịch hẹn của tôi").click();
  const field = page.getByRole("textbox", { name: "Mã lịch hẹn" });
  await expect(field).toBeFocused();
  await check(page, "tra-ma", [320, 360, 768, 1280]);
  await field.press("Enter");
  await expect(page.getByRole("alert")).toHaveText(
    "Vui lòng nhập mã lịch hẹn.",
  );
  await field.fill("ZZZ-ZZZ-ZZZ");
  await button(page, "Tra cứu").click();
  await expect(page.getByRole("alert")).toHaveText(
    "Mã lịch hẹn đã hết hạn hoặc không tồn tại.",
  );
  await field.fill(copied);
  await field.press("Enter");
  await expect(page.locator(".visit-state")).toHaveText("Chờ xác nhận");
  await button(page, "Tra mã khác").click();
  await expect(field).toHaveValue("");
  await page.keyboard.press("Escape");
  await expect(button(page, "Mở trình đơn")).toBeFocused();
  await expect(result).toHaveText(code);
  const dl = page.waitForEvent("download");
  await button(page, "Thêm vào lịch (.ics)").click();
  const event = await dl;
  expect(event.suggestedFilename()).toBe("Vuon-Tam-Smile.ics");
  const file = await readFile(await event.path(), "utf8");
  expect(file).toContain("BEGIN:VEVENT");
  expect(file).not.toContain(code);
  const staff = await browser.newContext({
    baseURL,
    viewport: { width: 360, height: 840 },
  });
  const visitor = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 880 },
  });
  const guest = await visitor.newPage();
  try {
    await guest.goto("/en");
    await button(guest, "Lịch hẹn của tôi").click();
    const input = guest.getByRole("textbox", { name: "Mã lịch hẹn" });
    await input.fill(copied.toLowerCase().replaceAll("-", " "));
    await input.press("Enter");
    const status = guest.locator(".visit-state");
    await expect(status).toHaveText("Chờ xác nhận");
    expect(guest.url()).toBe(baseURL + "/en");
    await expect(guest.getByRole("dialog")).not.toContainText(
      /Khách Mẫu|@|Chưa rõ|Xem, đổi hoặc hủy/,
    );
    await loginSample(staff.request);
    const admin = await staff.newPage();
    admin.on("response", async (res) => {
      if (res.url().endsWith("/api/lich") && !res.ok())
        console.warn("Lỗi API lịch", res.status(), (await res.json()).error);
    });
    admin.on("pageerror", (e) => errors.push(e.name));
    await admin.goto("/quan-tri");
    const row = admin.locator('.appointment[data-code="' + code + '"]');
    await expect(row.first()).toBeVisible();
    await check(admin, "hom-nay");
    await row
      .getByRole("button", { name: "Xác nhận", exact: true })
      .first()
      .click();
    await expect(admin.getByText("Đã cập nhật", { exact: true })).toBeVisible();
    await expect(row.first()).toContainText("Đã xác nhận");
    await button(guest, "Cập nhật").click();
    await expect(status).toHaveText("Đã xác nhận");
    await check(guest, "ket-qua", [320, 360, 768, 1280]);
    await page.getByRole("link", { name: "Xem, đổi hoặc hủy lịch" }).click();
    await expect(page.locator(".status-pill")).toHaveText("Đã xác nhận");
    await check(page, "lich-rieng");
    const old = await page.locator(".booked-time").innerText();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByText("Tin đã đăng ký")).toHaveCount(0);
    await button(page, "Đổi giờ").click();
    await button(page, "Giờ trống sớm nhất").click();
    await button(page, "Xác nhận đổi giờ").click();
    await expect(page.locator(".booked-time")).not.toHaveText(old);
    await expect(page.getByText(code, { exact: true })).toBeVisible();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    const latest = await page.locator(".booked-time").innerText();
    await button(guest, "Cập nhật").click();
    // The English lookup and Vietnamese booking must refer to the same clinic time.
    const [time, date] = latest.split(" · ");
    const [d, m, y] = date.split("/");
    const [hours, minutes] = time.split(":");
    const month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[
      Number(m) - 1
    ];
    const us = `${Number(hours) % 12 || 12}:${minutes} ${Number(hours) < 12 ? "AM" : "PM"} · ${month} ${Number(d)}, ${y}`;
    await expect(guest.locator(".lookup-result")).toContainText(us);
    await expect(guest.locator(".lookup-result")).toContainText(
      "Van Thanh Lam",
    );
    await expect(page.locator("main")).toContainText("Văn Thành Lâm");
    await button(admin, "Cập nhật").click();
    await expect(row.first()).toContainText(latest);
    const clickRow = async () => {
      await row.first().locator(".jump").click();
      await expect(
        admin.getByRole("dialog").getByText(/Khách Mẫu/),
      ).toBeVisible();
    };
    const perform = async (name: string) => {
      await button(admin, name).click();
      await expect(admin.getByRole("dialog")).toHaveCount(0);
    };
    await clickRow();
    await check(admin, "xu-ly");
    await perform("Đã báo khách");
    await button(admin, "Lịch hẹn").click();
    await admin.getByLabel("Ngày bắt đầu").fill([y, m, d].join("-"));
    await expect(row.first()).toBeVisible();
    await clickRow();
    await perform("Tiếp nhận");
    await expect(row.first()).toContainText("Đã đến");
    await clickRow();
    await perform("Hoàn tất khám");
    await expect(row.first()).toContainText("Đã hoàn thành");
    await button(guest, "Cập nhật").click();
    await expect(status).toHaveText("Đã hoàn thành");
    await expect(guest.getByText(/Bạn có thể tra cứu đến/)).toBeVisible();
    await check(guest, "hoan-thanh");
    await clickRow();
    const due = dateKey(Date.now() + 180 * day);
    await admin.getByLabel("Nhắc tái khám").fill(due);
    await perform("Lưu ngày nhắc");
    await expect(row.first()).toContainText("Nhắc tái khám");
    await button(admin, "7 ngày").click();
    await expect(admin.locator(".agenda-day")).toHaveCount(7);
    await check(admin, "lich-tuan");
    await button(page, "Cập nhật").click();
    await expect(page.locator(".status-pill")).toHaveText("Đã hoàn thành");
    const saved = await calendarDb().appointment.findUniqueOrThrow({
      where: { code },
      include: { consents: true, appointment_events: true },
    });
    expect(+saved.recall_due_utc!).toBe(midnight(due));
    const complete = saved.appointment_events.find(
      (e) => e.event_type === "COMPLETED",
    )!;
    const until = +complete.created_utc + 14 * day;
    const read = await post(guest.request, { action: "lookup", code });
    expect(read.headers()["cache-control"]).toContain("no-store");
    expect(await read.json()).toEqual({
      code,
      status: "COMPLETED",
      doctor: "Văn Thành Lâm",
      start: +saved.start_utc,
      expiresAt: until,
    });
    await guest.clock.install();
    await guest.goto("/vi/lich-hen");
    await input.fill(code.replaceAll("-", ""));
    await input.press("Enter");
    await expect(status).toHaveText("Đã hoàn thành");
    await guest.clock.fastForward(14 * day + 1000);
    await expect(guest.locator(".lookup-result")).toHaveCount(0);
    await expect(guest.locator("form.lookup").getByRole("alert")).toHaveText(
      "Mã lịch hẹn đã hết hạn hoặc không tồn tại.",
    );
    expect(saved.appointment_events.map((x) => x.event_type)).toEqual(
      expect.arrayContaining([
        "PENDING",
        "CONFIRMED",
        "MOVED",
        "ARRIVED",
        "NOTIFIED",
        "COMPLETED",
        "RECALL",
      ]),
    );
    expect(saved.consents).toMatchObject([
      { purpose: "PROCESS", decision: true, policy_version: "GD4-local-2" },
    ]);
    // Reproduce subscriptions recorded under the previous policy in the test DB.
    await calendarDb().consent.createMany({
      data: (["REMINDER", "MARKETING"] as const).map((purpose) => ({
        appointment_id: saved.id,
        contact_id: saved.contact_id,
        purpose,
        decision: true,
        policy_version: "GD4-local-1",
      })),
    });
    await button(page, "Cập nhật").click();
    await button(page, "Ngừng nhận tin nhắc lịch").click();
    await expect(button(page, "Ngừng nhận tin nhắc lịch")).toHaveCount(0);
    await button(page, "Ngừng nhận khuyến mãi").click();
    await expect(page.getByText("Tin đã đăng ký")).toHaveCount(0);
    await expect(
      page.getByText("Đã ngừng nhận tin theo yêu cầu."),
    ).toBeVisible();
    const log = await calendarDb().consent.findMany({
      where: { appointment_id: saved.id },
    });
    expect(log).toHaveLength(5);
    expect(
      log
        .filter((x) => !x.decision)
        .map((x) => x.purpose)
        .sort(),
    ).toEqual(["MARKETING", "REMINDER"]);
    await expect
      .poll(
        () =>
          calendarDb().delivery.count({
            where: { appointment_id: saved.id, delivered_utc: { not: null } },
          }),
        { timeout: 15000 },
      )
      .toBeGreaterThanOrEqual(4);
    expect(errors).toEqual([]);
  } finally {
    await visitor.close();
    await staff.close();
  }
});
test("BR-07 • giới hạn số lần thử mã trong cùng trình duyệt", async ({
  request,
}) => {
  for (let i = 0; i < 11; i++) {
    const attempt = await post(request, {
      action: "lookup",
      code: "VTS-" + randomUUID().replaceAll("-", "").slice(0, 10),
    });
    expect(attempt.status()).toBe(i === 10 ? 429 : 403);
    expect(await attempt.json()).toEqual({
      error: i === 10 ? "busy" : "invalid",
    });
  }
});
test("BR-05, BR-07, BR-09 • kiểm quyền, ca phụ bị khóa, cấp lại, tranh chấp xử lý", async ({
  request,
  browser,
}) => {
  const services = await catalog();
  const owner = await browser.newContext({ baseURL }),
    assistant = await browser.newContext({ baseURL });
  try {
    await loginSample(owner.request, "OWNER");
    await loginSample(assistant.request);
    const service = services[2].id;
    const { days } = (await (
      await post(request, { action: "slots", service })
    ).json()) as Availability;
    const start =
      days.at(-8)!.times[0] ?? days.flatMap((d) => d.times).at(-20)!;
    const input = {
      action: "create",
      service,
      key: randomUUID(),
      start,
      person: {
        name: "Khách Mẫu",
        mobile: "000" + randomInt(1000000, 9999999),
        email: "",
        note: "",
        relative: false,
        child: false,
        guardian: "",
        relation: "",
      },
      locale: "vi",
      consent: { processing: true },
      website: "",
    };
    for (const consent of [
      undefined,
      { processing: false },
      { processing: true, marketing: true },
      { processing: true, reminder: true },
    ]) {
      expect((await post(request, { ...input, consent })).status()).toBe(400);
    }
    const result = await post(request, input);
    expect(result.status()).toBe(200);
    const { receipt, token } = await result.json();
    const date = dateKey(start);
    const desk = async () =>
      (await (
        await post(owner.request, { action: "desk", date })
      ).json()) as Desk;
    const row = (await desk()).items.find((x) => x.code === receipt.code)!;
    const id = row.id;
    const helper = row.staff.find((x) => x !== row.doctor);
    expect(helper).toBeTruthy();
    const lock = { action: "lock", staff: helper, start, end: start + unit };
    expect((await post(request, { action: "detail", id })).status()).toBe(403);
    expect((await post(request, { action: "view", token, id })).status()).toBe(
      400,
    );
    expect(
      (await post(request, { action: "view", code: receipt.code })).status(),
    ).toBe(400);
    expect((await post(assistant.request, lock)).status()).toBe(403);
    expect((await post(owner.request, lock)).status()).toBe(200);
    const affected = (await desk()).items.find((x) => x.id === id)!;
    expect(affected.affected).toBe(true);
    expect(affected.status).toBe("PENDING");
    const reissue = await post(assistant.request, {
      action: "reissue",
      id,
      verified: true,
      revision: 1,
    });
    expect(reissue.status()).toBe(200);
    expect((await post(request, { action: "view", token })).status()).toBe(403);
    const newer = await reissue.json();
    expect(
      (await post(request, { action: "view", token: newer.token })).status(),
    ).toBe(200);
    const conclude = (to: string, req: APIRequestContext) =>
      post(req, {
        action: "transition",
        id,
        revision: 2,
        to,
        reason: "Kiểm thử",
      });
    const res = await Promise.all([
      conclude("CONFIRMED", assistant.request),
      conclude("EXPIRED", owner.request),
    ]);
    expect(res.map((x) => x.status()).sort()).toEqual([200, 409]);
    expect(res[0].status()).toBe(409);
    expect(
      (await post(request, { action: "view", token: newer.token })).status(),
    ).toBe(200);
    expect(
      (
        await post(owner.request, { action: "notified", id, revision: 3 })
      ).status(),
    ).toBe(200);
  } finally {
    await owner.close();
    await assistant.close();
  }
});
test("Chủ phòng khám • chỉnh ca mẫu, quyền thông báo và thêm lịch qua điện thoại", async ({
  page,
}) => {
  await loginSample(page.request, "OWNER");
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto("/quan-tri");
  await expect(page.locator(".metrics")).toBeVisible();
  await button(page, "Giờ làm việc").click();
  await check(page, "gio-lam", [360, 768, 1280]);
  await button(page, "Lưu thay đổi").click();
  await expect(page.getByText("Đã lưu giờ làm việc")).toBeVisible();
  await button(page, "Khóa giờ").click();
  await expect(page.getByLabel("Đối tượng")).toBeVisible();
  await check(page, "khoa-gio", [360, 768, 1280]);
  await page.keyboard.press("Escape");
  await page.context().grantPermissions(["notifications"]);
  await button(page, "Bật thông báo").click();
  await expect(
    page.getByText("Thông báo khi mở trang", { exact: true }),
  ).toBeVisible();
  await button(page, "Thêm lịch").click();
  await expect(page.getByLabel("Nguồn đặt lịch")).toHaveValue("PHONE");
  await page.getByRole("radio").nth(1).check();
  await button(page, "Chọn giờ").click();
  await button(page, "Tuần sau").click();
  await page.locator('.fortnight button[data-empty="false"]').first().click();
  await page.locator(".picks button").last().click();
  await enterContact(page);
  await button(page, "Xem lại").click();
  await page.locator("#processing").check();
  await button(page, "Gửi yêu cầu").click();
  await expect(page.locator("h2.code")).toBeVisible();
  await page.getByRole("link", { name: "Xem, đổi hoặc hủy lịch" }).click();
  await button(page, "Hủy lịch").click();
  await button(page, "Xác nhận hủy lịch").click();
  await expect(page.locator(".status-pill")).toHaveText("Khách đã hủy");
});
test("BR-06 • chỉ yêu cầu phép tính khi có dấu hiệu spam, CSRF và bẫy bot", async ({
  request,
}) => {
  const [s] = await catalog();
  const input = {
    action: "create",
    service: s.id,
    key: randomUUID(),
    start: unit,
    person: {
      name: "Khách Mẫu",
      mobile: "000" + randomInt(1000000, 9999999),
      email: "",
      note: "",
      relative: false,
      child: false,
      guardian: "",
      relation: "",
    },
    locale: "vi",
    consent: { processing: true },
    website: "",
  };
  expect((await request.post("/api/lich", { data: input })).status()).toBe(403);
  expect((await post(request, { ...input, website: "bot" })).status()).toBe(
    400,
  );
  for (let i = 0; i < 4; i++)
    expect((await post(request, input)).status()).toBe(409);
  const limited = await post(request, input);
  expect(limited.status()).toBe(429);
  expect((await limited.json()).error).toBe("puzzle");
});
for (const l of ["en", "zh"])
  test("Lịch và liên kết không hợp lệ • " + l, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/" + l + "/dat-lich");
    await page.getByRole("radio").first().check();
    await button(page, "Chọn giờ").click();
    await expect(page.locator(".fortnight button")).toHaveCount(14);
    await check(page, "chon-gio-" + l, [390]);
    await page.goto("/" + l + "/lich-hen#invalid");
    await expect(page.locator("main [role=alert]")).toContainText(
      "không còn hiệu lực",
    );
    await check(page, "khong-hop-le-" + l, [390]);
  });
test("GĐ4 • kéo sang ngày khác, chờ xác nhận, từ chối kèm giờ khác và nhả chỗ", async ({
  page,
  playwright,
}) => {
  const guest = await playwright.request.newContext({ baseURL });
  try {
    await loginSample(page.request);
    const [one] = await catalog();
    const { days } = (await (
      await post(guest, {
        action: "slots",
        service: one.id,
        doctor: one.doctors[0].id,
      })
    ).json()) as Availability;
    const [first, next] = days.slice(18).filter((x) => x.times.length);
    const start = first.times.at(-1)!;
    const r = await post(guest, {
      action: "create",
      service: one.id,
      doctor: one.doctors[0].id,
      key: randomUUID(),
      start,
      person: {
        name: "Khách Mẫu",
        mobile: "000" + randomInt(1000000, 9999999),
        email: "",
        note: "",
        relative: false,
        child: false,
        guardian: "",
        relation: "",
      },
      locale: "vi",
      consent: { processing: true },
      website: "",
    });
    expect(r.status()).toBe(200);
    const { receipt, token } = await r.json();
    const view = async () =>
      await (await post(guest, { action: "view", token })).json();
    await page.goto("/quan-tri");
    await button(page, "Lịch hẹn").click();
    await button(page, "7 ngày").click();
    await page.getByLabel("Ngày bắt đầu").fill(first.date);
    const row = page.locator(
      '.agenda .appointment[data-code="' + receipt.code + '"]',
    );
    await expect(row).toBeVisible();
    const target = page
      .locator(".agenda-day")
      .nth((midnight(next.date) - midnight(first.date)) / day);
    // A week column can be taller than the screen as fixtures accumulate.
    // Keep the source and the adjacent drop zone visible throughout the drag.
    await row.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await row.dragTo(target, { steps: 12, scroll: "none" });
    await expect(page.getByText(/Chọn giờ trên ngày/)).toBeVisible();
    await page.locator(".picks button").first().click();
    expect((await view()).start).toBe(start);
    await button(page, "Xác nhận đổi giờ").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(target.getByText(receipt.code)).toBeVisible();
    const moved = await view();
    expect(moved.start).toBe(next.times[0]);
    expect(moved.code).toBe(receipt.code);
    await row.locator(".jump").focus();
    await page.keyboard.press("Enter");
    await button(page, "Từ chối").click();
    await page.getByLabel("Lý do gửi khách").fill("Ca thử thay đổi");
    await button(page, "Giờ trống sớm nhất").click();
    await button(page, "Gửi lời từ chối").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const rejected = await view();
    expect(rejected.reason).toBe("Ca thử thay đổi");
    expect(rejected.status).toBe("REJECTED");
    expect(rejected.alternative).toBeGreaterThan(0);
    const held = await calendarDb().appointmentSlot.count({
      where: { appointment: { code: receipt.code } },
    });
    expect(held).toBe(0);
  } finally {
    await guest.dispose();
  }
});
