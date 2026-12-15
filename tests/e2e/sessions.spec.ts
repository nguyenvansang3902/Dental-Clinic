import { test, expect } from "@playwright/test";
import { code, pending, random, send, qa } from "./fixture";
test("Đăng nhập bằng mã mới trên thiết bị thứ hai và thu hồi phiên từ giao diện", async ({
  page,
  playwright,
}) => {
  const first = await playwright.request.newContext({
    baseURL: "http://127.0.0.1:3107",
  });
  try {
    const person = await pending("ASSOCIATE"),
      pw = random();
    const begin = await send(first, {
      action: "begin",
      handle: person.handle,
      password: person.temporary,
    });
    const { setup } = await begin.json();
    const registered = await send(first, {
      action: "verify",
      code: code(setup),
      newPassword: pw,
    });
    expect(registered.status()).toBe(200);
    await page.goto("/quan-tri/dang-nhap");
    await page.locator("#vts-handle").fill(person.handle);
    await page.locator("#vts-password").fill(pw);
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    await expect(page.locator("#vts-code")).toBeVisible();
    await page.locator("#vts-code").fill(code(setup, 1));
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(page).toHaveURL("/quan-tri");
    await page.locator(".staff-strip a").click();
    await expect(
      page.getByRole("heading", { name: "Bảo mật tài khoản" }),
    ).toBeVisible();
    const end = page.getByRole("button", { name: "Kết thúc phiên" });
    await expect(end).toHaveCount(1);
    await end.click();
    await expect(end).toHaveCount(0);
    expect((await first.get("/quan-tri", { maxRedirects: 0 })).status()).toBe(
      307,
    );
    expect(
      await qa.auditLog.count({
        where: { actor_id: person.id, action: "NEW_DEVICE" },
      }),
    ).toBe(2);
    expect(
      await qa.auditLog.count({
        where: { actor_id: person.id, action: "REVOKED" },
      }),
    ).toBe(1);
  } finally {
    await first.dispose();
  }
});
