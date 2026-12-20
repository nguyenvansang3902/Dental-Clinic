import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = "http://127.0.0.1:3106";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3106"],
  {
    stdio: "inherit",
    windowsHide: true,
    env: { ...process.env, NODE_ENV: "production" },
  },
);
let browser;
try {
  for (let n = 0; n < 60; n++) {
    await delay(300);
    if (server.exitCode !== null)
      throw Error("Không mở được bản kiểm tra ở cổng 3106");
    if (
      await fetch(base + "/vi").then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
  }
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 140));
  });
  await page.addInitScript(() => {
    window.vtsPerf = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.vtsPerf.lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!e.hadRecentInput) window.vtsPerf.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const r = await page.goto(base + "/vi", { waitUntil: "networkidle" });
  assert.equal(r.status(), 200);
  const csp = r.headers()["content-security-policy"];
  assert(
    csp.includes("frame-ancestors 'none'") &&
      csp.includes("'nonce-") &&
      !csp.includes("unsafe-eval"),
  );
  const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
  assert.ok(nonce);
  assert.ok(
    await page.evaluate(
      (token) =>
        Array.from(document.scripts)
          .filter((s) => s.src || s.type === "application/ld+json")
          .every((s) => s.nonce === token),
      nonce,
    ),
  );
  assert.equal(
    JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent(),
    )["@type"],
    "Dentist",
  );
  await page.evaluate(() =>
    Promise.all([...document.images].map((i) => i.decode())),
  );
  await page
    .waitForFunction(() => window.vtsPerf.lcp > 0, null, { timeout: 3000 })
    .catch(() => {});
  const perf = await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode()));
    const resources = performance.getEntriesByType("resource");
    return {
      ...window.vtsPerf,
      KB: Math.round(resources.reduce((n, r) => n + r.transferSize, 0) / 1024),
      external: resources.filter(
        (r) => new URL(r.name).origin !== location.origin,
      ).length,
    };
  });
  console.log("Trang chủ • 360px • localhost", perf);
  assert.equal(perf.external, 0);
  await page.locator(".quick a").click();
  await page.waitForURL("**/vi/dat-lich");
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Chọn giờ", exact: true }).click();
  await page
    .getByRole("heading", { name: "Chọn giờ khám" })
    .waitFor({ timeout: 5000 });
  for (const lang of ["en", "zh"]) {
    await page.goto(base + "/" + lang);
    assert.equal(await page.locator(".guest").getAttribute("lang"), "vi");
    assert.equal(await page.locator(".translation").count(), 1);
    assert.match(await page.locator("h1").innerText(), /Bạn đang lo gì/);
  }
  assert.deepEqual(errors, []);
  const admin = await fetch(base + "/quan-tri");
  const html = await admin.text();
  console.log(
    "Admin HTTP",
    admin.status,
    "• chứa lịch mẫu",
    html.includes("VTS-M01"),
  );
  assert(!html.includes("VTS-M01") && !html.includes("Ưu tiên xác nhận"));
  assert.equal(admin.status, 404);
  const blocked = await page.request.post(base + "/api/lich", {
    data: { action: "desk" },
  });
  assert.equal(blocked.status(), 404);
  console.log("API lịch local HTTP", blocked.status());
  const notices = await page.request.get(base + "/api/quan-tri/canh-bao", {
    headers: { "x-vts-notices": "1" },
  });
  assert.equal(notices.status(), 404);
  assert.match(notices.headers()["cache-control"], /no-store/);
  console.log("API cảnh báo HTTP", notices.status());
  const content = await page.request.post(base + "/api/noi-dung", {
    data: { action: "read" },
  });
  assert.equal(content.status(), 403);
  assert.deepEqual(await content.json(), { error: "denied" });
  await page.goto(base + "/vi/bang-gia");
  await page.locator(".directory-empty").waitFor();
  assert.equal(await page.locator(".rate-line").count(), 0);
  assert.equal(await page.locator(".directory-empty blockquote").count(), 0);
  assert.ok(
    await page.locator(".directory-empty img").evaluate(async (img) => {
      await img.decode();
      return img.naturalWidth > 0;
    }),
  );
  const poster = await page.locator(".price-poster").boundingBox();
  assert.ok(poster && Math.abs(poster.height / poster.width - 7 / 5) < 0.01);
  const chatRequests = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/chat"))
      chatRequests.push(request.method());
  });
  await page.locator(".catalog-quick .chat-trigger").click();
  assert.equal(
    await page.getByRole("dialog").locator("textarea").inputValue(),
    "",
  );
  assert.equal(await page.locator(".send-chat").count(), 0);
  await page.keyboard.press("Escape");
  assert.deepEqual(chatRequests, []);
  assert.deepEqual(errors, []);
  console.log("GĐ6 • kho nội dung cục bộ bị chặn, không xuất giá thử");
  console.log("Đạt • CSP, trang chủ, đặt lịch mẫu, chặn Admin ở bản build");
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const done = once(server, "exit");
    server.kill();
    await done;
  }
}
