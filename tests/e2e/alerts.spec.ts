import { test, expect } from "@playwright/test";
import { qa, loginSample, send } from "./fixture";
import { mkdir } from "node:fs/promises";

const url = "/api/quan-tri/canh-bao";
const options = { headers: { "x-vts-notices": "1" } };
test("GĐ10A • thông báo theo vai trò, không chạm phiên và dừng khi đăng xuất", async ({
  page,
  request,
}) => {
  expect((await request.get(url, options)).status()).toBe(403);
  const staff = await loginSample(request);
  await loginSample(page.request, "OWNER");
  const session = await qa.session.findFirstOrThrow({
    where: { user_id: staff.id },
  });
  await qa.auditLog.createMany({
    data: Array.from({ length: 5 }, () => ({
      actor_id: staff.id,
      action: "AUTH_FAILED",
      resource_type: "identity",
    })),
  });
  const res = await request.get(url, options);
  expect(res.headers()["cache-control"]).toContain("no-store");
  const data = await res.json();
  expect(data.backup).toBeNull();
  expect(data.surge).toBe(true);
  expect(data.warnings.length).toBeGreaterThan(0);
  for (const warning of data.warnings) expect(warning.actor).toBe(staff.handle);
  expect(
    (await qa.session.findUniqueOrThrow({ where: { id: session.id } }))
      .last_utc,
  ).toEqual(session.last_utc);
  expect((await page.request.get(url)).status()).toBe(403);
  const office = await (await page.request.get(url, options)).json();
  expect(office.surge).toBe(true);
  expect(office.backup).not.toBeNull();
  await page.goto("/quan-tri/bao-mat");
  await expect(
    page.getByText("Sao lưu trên máy", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/ít nhất 5 lần/)).toBeVisible();
  if (process.env.VTS_CAPTURE_GD10 === "yes") {
    await mkdir("private/gd10", { recursive: true });
    for (const width of [360, 768, 940, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.locator(".security-health").scrollIntoViewIfNeeded();
      await page.screenshot({
        path: "private/gd10/bao-mat-" + width + ".png",
        animations: "disabled",
      });
    }
  }
  await send(request, { action: "logout" });
  expect([401, 403]).toContain((await request.get(url, options)).status());
});
