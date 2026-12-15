import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { qa, random, pending, loginSample, send, code } from "./fixture";
const entry = "/quan-tri/dang-nhap",
  api = "/api/quan-tri",
  origin = "http://127.0.0.1:3107";
const path = "docs/gd3";
async function visible(page: Page) {
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (i) => i.decode()));
  });
  const errors = (await new AxeBuilder({ page }).analyze()).violations
    .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
    .map((v) => [v.id, v.nodes.map((n) => n.target)]);
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
async function capture(page: Page, file: string) {
  if (process.env.VTS_CAPTURE !== "yes") return;
  await mkdir(path, { recursive: true });
  await page.screenshot({
    path: path + "/" + file + ".png",
    fullPage: true,
    animations: "disabled",
  });
}
test("Khách không có phiên, sai nguồn, thiếu CSRF, trường thừa và kích thước", async ({
  request,
}) => {
  for (const name of ["", "/bao-mat", "/tai-khoan", "/nhat-ky"]) {
    const r = await request.get("/quan-tri" + name, { maxRedirects: 0 });
    expect([303, 307, 308]).toContain(r.status());
    expect(r.headers()["location"]).toContain(entry);
  }
  expect(
    (
      await request.post(api, {
        headers: { origin },
        data: { action: "logout" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await send(request, { action: "logout" }, "https://example.invalid")
    ).status(),
  ).toBe(403);
  expect((await send(request, { action: "logout" })).status()).toBe(401);
  expect(
    (
      await send(request, {
        action: "invite",
        handle: "sample",
        password: random(),
        code: "000000",
      })
    ).status(),
  ).toBe(401);
  expect(
    (await send(request, { action: "logout", other: true })).status(),
  ).toBe(400);
  expect(
    (
      await send(request, { action: "begin", password: "a".repeat(8193) })
    ).status(),
  ).toBe(400);
});
test("Bác sĩ phụ dùng Hôm nay, không xem nhật ký, quản lý tài khoản hay thu hồi phiên người khác", async ({
  page,
  playwright,
}) => {
  const user = await loginSample(page.request);
  await page.goto("/quan-tri/bao-mat");
  await expect(
    page.getByRole("heading", { name: "Bảo mật tài khoản" }),
  ).toBeVisible();
  await expect(page.locator(".security nav a")).toHaveCount(1);
  for (const url of ["/quan-tri/nhat-ky", "/quan-tri/tai-khoan"]) {
    const r = await page.request.get(url);
    expect(r.status()).toBe(404);
    expect((await r.text()).includes("qa-")).toBe(false);
  }
  const other = await playwright.request.newContext({ baseURL: origin });
  try {
    const owner = await loginSample(other, "OWNER");
    const session = await qa.session.findFirstOrThrow({
      where: { user_id: owner.id },
    });
    expect(
      (await send(page.request, { action: "revoke", id: session.id })).status(),
    ).toBe(403);
    expect(
      (
        await send(page.request, {
          action: "toggle",
          id: owner.id,
          active: false,
          password: user.password,
          code: code(user.setup, 1),
        })
      ).status(),
    ).toBe(403);
    expect((await other.get("/quan-tri/tai-khoan")).status()).toBe(200);
  } finally {
    await other.dispose();
  }
  const events = await qa.auditLog.findMany({ where: { actor_id: user.id } });
  expect(
    events.filter((e) => e.action === "DENIED").length,
  ).toBeGreaterThanOrEqual(4);
  for (const secret of [
    user.temporary,
    user.password,
    user.setup,
    ...user.codes,
  ])
    expect(JSON.stringify(events).includes(secret)).toBe(false);
});
test("Khởi tạo, xác thực hai bước và khôi phục trên điện thoại", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const { id, handle, temporary } = await pending("OWNER"),
    password = random();
  const click = (text: string) =>
    page.getByRole("button", { name: text, exact: true }).click();
  const fill = (name: string, value: string) =>
    page.locator("#vts-" + name).fill(value);
  async function begin(pw: string) {
    await page.goto(entry);
    await fill("handle", handle);
    await fill("password", pw);
    await click("Tiếp tục");
  }
  await begin(temporary);
  await expect(page.locator(".enrol img")).toBeVisible();
  const seed = await page.locator(".enrol code").textContent();
  expect(
    (await page.request.get("/quan-tri", { maxRedirects: 0 })).status(),
  ).toBe(307);
  await fill("newPassword", password);
  await fill("again", password);
  await fill("code", code(seed!));
  await click("Hoàn tất xác thực");
  await expect(page.locator(".codes li")).toHaveCount(8);
  const recovery = await page.locator(".codes li").first().textContent();
  const cookies = await page.context().cookies();
  const session = cookies.find((c) => c.name === "__Host-vts-session");
  expect(
    Boolean(
      session?.httpOnly && session.secure && session.sameSite === "Strict",
    ),
  ).toBe(true);
  const stored = await qa.user.findUniqueOrThrow({ where: { id } });
  expect(stored.password_hash.startsWith("$argon2id$")).toBe(true);
  expect(Buffer.from(stored.totp_enc!).includes(seed!)).toBe(false);
  expect(
    await qa.recoveryCode.count({ where: { user_id: id, used_utc: null } }),
  ).toBe(8);
  await page.getByRole("checkbox").check();
  await click("Mở trang quản trị");
  await expect(page).toHaveURL("/quan-tri");
  await click("Đăng xuất");
  await expect(page).toHaveURL(entry);
  await begin(password);
  await click("Tôi không dùng được ứng dụng xác thực");
  await fill("recovery", recovery!);
  await click("Tiếp tục");
  await expect(page.locator(".enrol img")).toBeVisible();
  const fresh = await page.locator(".enrol code").textContent();
  expect(fresh !== seed).toBe(true);
  await fill("code", code(fresh!));
  await click("Hoàn tất xác thực");
  await expect(page.locator(".codes li")).toHaveCount(8);
  await send(page.request, { action: "logout" });
  await send(page.request, { action: "begin", handle, password });
  expect(
    (await send(page.request, { action: "recover", code: recovery })).status(),
  ).toBe(401);
});
test("Khóa sau năm lần sai, cảnh báo và phiên nhàn rỗi", async ({
  request,
}) => {
  const u = await loginSample(request);
  const session = await qa.session.findFirstOrThrow({
    where: { user_id: u.id },
  });
  await qa.session.update({
    where: { id: session.id },
    data: { last_utc: new Date(Date.now() - 31 * 60 * 1000) },
  });
  expect((await request.get("/quan-tri", { maxRedirects: 0 })).status()).toBe(
    307,
  );
  for (let i = 0; i < 5; i++)
    expect(
      (
        await send(request, {
          action: "begin",
          handle: u.handle,
          password: random(),
        })
      ).status(),
    ).toBe(401);
  expect(
    (
      await send(request, {
        action: "begin",
        handle: u.handle,
        password: u.password,
      })
    ).status(),
  ).toBe(401);
  for (const action of ["NEW_DEVICE", "LOCKED"])
    expect(await qa.auditLog.count({ where: { actor_id: u.id, action } })).toBe(
      1,
    );
});
test("Chủ phòng khám xác nhận lại khi tạo và khóa bác sĩ phụ", async ({
  request,
  playwright,
}) => {
  const owner = await loginSample(request, "OWNER");
  const handle = "qa-" + random().toLowerCase().slice(0, 12);
  expect((await send(request, { action: "invite", handle })).status()).toBe(
    400,
  );
  const response = await send(request, {
    action: "invite",
    handle,
    password: owner.password,
    code: code(owner.setup, 1),
  });
  expect(response.status()).toBe(200);
  const { temporary } = await response.json();
  const other = await playwright.request.newContext({ baseURL: origin });
  try {
    const { setup } = await (
      await send(other, { action: "begin", handle, password: temporary })
    ).json();
    expect(
      (
        await send(other, {
          action: "verify",
          newPassword: random(),
          code: code(setup),
        })
      ).status(),
    ).toBe(200);
    const { id } = await qa.user.findUniqueOrThrow({ where: { handle } });
    const second = await loginSample(request, "OWNER");
    const toggle = {
      action: "toggle",
      active: false,
      id,
      password: second.password,
      code: code(second.setup, 1),
    };
    expect((await send(request, toggle)).status()).toBe(200);
    expect((await other.get("/quan-tri", { maxRedirects: 0 })).status()).toBe(
      307,
    );
    expect(
      await qa.session.count({ where: { user_id: id, revoked_utc: null } }),
    ).toBe(0);
  } finally {
    await other.dispose();
  }
});
test("Một mã chỉ dùng được một lần, cập nhật mật khẩu thu hồi toàn bộ phiên", async ({
  request,
}) => {
  const u = await loginSample(request, "OWNER");
  const begin = { action: "begin", handle: u.handle, password: u.password };
  expect((await send(request, { action: "logout" })).status()).toBe(200);
  await send(request, begin);
  const { csrf } = await (await request.get(api)).json();
  const pin = code(u.setup, 1);
  const replies = await Promise.all(
    [0, 1].map(() =>
      request.post(api, {
        data: { action: "verify", code: pin },
        headers: { origin, "X-VTS-CSRF": csrf },
      }),
    ),
  );
  expect(replies.filter((r) => r.status() === 200)).toHaveLength(1);
  const change = {
    action: "password",
    password: u.password,
    newPassword: random(),
    code: pin,
  };
  expect((await send(request, change)).status()).toBe(400);
  const second = await loginSample(request, "ASSOCIATE");
  expect(
    (
      await send(request, {
        ...change,
        password: second.password,
        code: code(second.setup, 1),
      })
    ).status(),
  ).toBe(200);
  expect((await request.get("/quan-tri", { maxRedirects: 0 })).status()).toBe(
    307,
  );
});
for (const width of [360, 768, 1280])
  test("Giao diện nhân viên • " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 940 });
    await page.goto(entry);
    await visible(page);
    await capture(page, "dang-nhap-" + width);
    await loginSample(page.request, "OWNER");
    for (const route of ["bao-mat", "tai-khoan", "nhat-ky"]) {
      await page.goto("/quan-tri/" + route);
      await visible(page);
      if (route === "bao-mat") await capture(page, route + "-" + width);
      else if (process.env.VTS_CAPTURE === "yes") {
        await page.screenshot({
          path: path + "/" + route + "-" + width + ".png",
          animations: "disabled",
        });
      }
    }
    await page.goto("/quan-tri/tai-khoan");
    await page.getByRole("button", { name: "Thêm bác sĩ phụ" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await visible(page);
  });
