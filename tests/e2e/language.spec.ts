import {
  test,
  expect,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { code, loginSample } from "./fixture";
import type { Row } from "../../src/i18n/entries";
import AxeBuilder from "@axe-core/playwright";
async function call(req: APIRequestContext, data: object, status = 200) {
  const { csrf } = await (await req.get("/api/quan-tri")).json();
  const r = await req.post("/api/noi-dung", {
    data,
    headers: { origin: "http://127.0.0.1:3107", "x-vts-csrf": csrf },
  });
  expect(r.status(), r.ok() ? "" : await r.text()).toBe(status);
  return r.json();
}
async function capture(page: Page, tag: string) {
  for (const width of [360, 640, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 840 : 950 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      tag + width,
    ).toBe(true);
    if ([360, 768, 1280].includes(width)) {
      if (process.env.VTS_CAPTURE_GD7 === "yes") {
        if (tag === "duyet")
          await page
            .locator(".translations")
            .evaluate((e) => e.scrollIntoView({ block: "center" }));
        await page.screenshot({
          path: "docs/gd7/" + tag + "-" + width + ".png",
          animations: "disabled",
        });
      }
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations
          .filter((x) => ["serious", "critical"].includes(x.impact ?? ""))
          .map((x) => [x.id, x.nodes.map((n) => n.target)]),
      ).toEqual([]);
    }
  }
}
test("GĐ7 • duyệt từng câu, quyền, CSV và giữ trang khi đổi ngôn ngữ", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(180000);
  const req = page.request,
    owner = await loginSample(req, "OWNER");
  const guestContext = await browser.newContext({ baseURL }),
    guest = await guestContext.newPage(),
    staff = await browser.newPage({ baseURL });
  const list = { action: "list", locale: "zh" };
  await call(guest.request, list, 403);
  await loginSample(staff.request);
  await call(staff.request, list, 403);
  const rows: Row[] = (await call(req, list)).rows;
  const current = rows.find(
    (x) => x.key === "ui.directory.headers.gioi-thieu",
  )!;
  const text =
    current.text === "欢迎来到 Vươn Tầm Smile 口腔诊所"
      ? "关于 Vươn Tầm Smile 口腔诊所"
      : "欢迎来到 Vươn Tầm Smile 口腔诊所";
  const job = {
    action: "save",
    locale: "zh",
    key: current.key,
    stamp: current.stamp,
    text,
  };
  await call(staff.request, job, 403);
  const saved: Row = (await call(req, job)).row;
  await call(req, { ...job, text: "无效" }, 409);
  await call(req, { ...job, stamp: saved.stamp, text: "{bad}" }, 409);
  const path = "/zh/gioi-thieu";
  const raw = async () => {
    for (const headers of [{ RSC: "1" }, {}] as Record<string, string>[]) {
      const r = await guest.request.get(path, { headers });
      expect(r.status()).toBe(200);
      expect((await r.text()).includes(text)).toBe(false);
    }
  };
  await raw();
  await page.goto("/quan-tri");
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await btn("Dịch vụ và giá").click();
  await btn("Bản dịch").click();
  await btn("简体中文").click();
  await page.locator(".tr-filters select").first().selectOption("directory");
  const search = page.getByLabel("Tìm theo nội dung");
  await search.fill("Nha khoa Vươn Tầm Smile");
  const area = page.locator("#translated");
  await expect(area).toHaveValue(text);
  try {
    await capture(page, "duyet");
    await btn("Duyệt bản dịch").click();
    await expect(page.locator(".tr-pair")).toContainText(owner.handle);
    await guest.goto(path);
    await expect(guest.locator("h1")).toHaveText(text);
    await expect(guest.locator(".guest")).toHaveCSS(
      "font-family",
      /Noto Sans SC/,
    );
    await capture(guest, "trung");
    await guest.goto("/en/gioi-thieu");
    await expect(guest.locator("h1")).toHaveText(current.source);
    await guest.goto("/en/tin-tuc?loai=offer#main");
    await guest.locator("header .language").click();
    await guest.getByRole("menuitem", { name: "简体中文" }).click();
    await expect(guest).toHaveURL("/zh/tin-tuc?loai=offer#main");
    const proof = {
      action: "export",
      locale: "zh",
      password: owner.password,
      code: code(owner.setup, 1),
    };
    await call(staff.request, proof, 403);
    const { csv } = await call(req, proof);
    expect(csv.includes(text)).toBe(true);
    expect(csv.includes(owner.handle)).toBe(true);
    await call(req, proof, 403);
  } finally {
    const row: Row = (await call(req, list)).rows.find(
      (r: Row) => r.key === job.key,
    );
    await call(req, {
      ...job,
      stamp: row.stamp,
      text: "Vươn Tầm Smile 口腔诊所",
    });
  }
  await raw();
  await guestContext.close();
  await staff.close();
});
