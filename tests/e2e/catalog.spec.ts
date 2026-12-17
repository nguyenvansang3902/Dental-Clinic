import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { loginSample } from "./fixture";
import {
  emptyDetails,
  type Desk,
  type Price,
} from "../../src/catalog/contracts";
import { randomUUID } from "node:crypto";
async function post(
  req: APIRequestContext,
  data: object,
  status = 200,
): Promise<Desk> {
  const { csrf } = await (await req.get("/api/quan-tri")).json();
  const r = await req.post("/api/noi-dung", {
    data,
    headers: { origin: "http://127.0.0.1:3107", "x-vts-csrf": csrf },
  });
  expect(
    r.status(),
    JSON.stringify(data).slice(0, 80) + " " + (r.ok() ? "" : await r.text()),
  ).toBe(status);
  return r.json();
}
async function capture(page: Page, label: string) {
  for (const width of [360, 680, 768, 1030, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 920 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      label + width,
    ).toBe(true);
    if (
      process.env.VTS_CAPTURE_GD6 === "yes" &&
      [360, 768, 1280].includes(width)
    ) {
      if (label === "duyet-gia")
        await page.locator(".comparison").first().scrollIntoViewIfNeeded();
      await page.screenshot({
        path: "docs/gd6/" + label + "-" + width + ".png",
        animations: "disabled",
        caret: "initial",
      });
    }
  }
}
async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations
      .filter((v) => ["critical", "serious"].includes(v.impact ?? ""))
      .map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
}
const btn = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
async function raw(
  req: APIRequestContext,
  url: string,
  forbidden: string[],
  status = 200,
) {
  for (const rsc of [false, true]) {
    const r = await req.get(url, { headers: rsc ? { RSC: "1" } : {} });
    expect(r.status(), url).toBe(status);
    if (rsc && status === 200)
      expect(r.headers()["content-type"]).toContain("text/x-component");
    const text = await r.text();
    for (const token of forbidden)
      expect(text.includes(token), url + " " + token + " " + rsc).toBe(false);
  }
}
test("BR-10 • giá, hoàn tác, phân quyền, ẩn ngay cả trong RSC và đường dẫn trực tiếp", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(160000);
  const req = page.request,
    guestContext = await browser.newContext({ baseURL, locale: "vi-VN" }),
    guest = await guestContext.newPage(),
    staff = await browser.newPage({ baseURL });
  const read = () => post(req, { action: "read" });
  const owner = await loginSample(req, "OWNER");
  await loginSample(staff.request);
  await post(guest.request, { action: "read" }, 403);
  const suffix = randomUUID().slice(0, 8),
    slug = "tham-kham-" + suffix,
    name = "Khám định kỳ " + suffix;
  const service = {
    slug,
    name,
    group: "Chăm sóc răng miệng",
    chair: 30,
    cleanup: 15,
    both: true,
    assistant: true,
    booking: "CONSULT_ONLY",
    visible: true,
    details: {
      ...emptyDetails(),
      audience: "Nội dung để kiểm tra hiển thị " + suffix,
    },
  };
  const pageUrl = "/vi/dich-vu/" + slug;
  const canary = "Gói cơ bản " + suffix;
  const values = [
    "987654321",
    "987.654.321",
    "987,654,321",
    "Ghi chú " + suffix,
  ];
  let data = await read();
  const write = async (action: string, value: object) =>
    (data = await post(req, { action, value, revision: data.revision }));
  const show = async (area: string, visible: boolean) =>
    (data = await post(req, {
      action: "show",
      area,
      visible,
      revision: data.revision,
    }));
  try {
    await post(
      staff.request,
      { action: "service", revision: data.revision, value: service },
      403,
    );
    await write("service", service);
    const row = data.services.find((s) => s.slug === slug)!;
    const value: Price = {
      service: row.id!,
      name: canary,
      unit: "visit",
      kind: "FIXED",
      mode: "PUBLIC",
      low: 987654321,
      high: null,
      note: values[3],
      date: "2020-01-01",
      warranty: "",
    };
    await post(
      staff.request,
      { action: "price", revision: data.revision, value },
      403,
    );
    await post(
      req,
      { action: "price", revision: data.revision - 1, value },
      409,
    );
    await write("price", value);
    const item = () => data.prices.find((p) => p.name === canary)!;
    expect((await post(staff.request, { action: "read" })).prices).toEqual([]);
    await guest.goto(pageUrl);
    await expect(guest.getByText(/987\.654\.321 VND/)).toBeVisible();
    await guest.getByRole("link", { name: "Đặt lịch", exact: true }).click();
    await expect(
      guest.getByRole("radio", { name: new RegExp(suffix) }),
    ).toBeChecked();
    await page.goto("/quan-tri");
    await btn(page, "Dịch vụ và giá").click();
    await btn(page, "Bảng giá").click();
    await page.getByRole("searchbox").fill(suffix);
    const line = page.locator(".editor-row").filter({ hasText: canary });
    await line.getByRole("button").click();
    await page.getByLabel("Giá (VND)", { exact: true }).fill("420000");
    await btn(page, "Xem trước").click();
    await expect(page.locator(".comparison")).toContainText("420.000 VND");
    expect((await read()).prices.find((p) => p.name === canary)?.low).toBe(
      987654321,
    );
    await capture(page, "duyet-gia");
    await audit(page);
    await btn(page, "Xác nhận lưu").click();
    await expect(line).toContainText("420.000 VND");
    await guest.goto("/vi/bang-gia");
    await expect(
      guest.locator(".rate-line").filter({ hasText: canary }),
    ).toContainText("420.000 VND");
    await btn(page, "Lịch sử giá").click();
    const latest = page.locator(".editor-history").first();
    await expect(latest).toContainText(owner.handle);
    await latest.getByRole("button", { name: "Hoàn tác" }).click();
    await btn(page, "Xác nhận lưu").click();
    await expect(page.locator(".editor-form")).toHaveCount(0);
    data = await read();
    expect(item().low).toBe(987654321);
    await write("price", { ...item(), mode: "REQUEST" });
    await write("price", {
      ...value,
      name: "Gói mở rộng " + suffix,
      low: 420000,
      high: 620000,
      kind: "RANGE",
      note: "",
    });
    for (const url of [
      "/vi",
      "/vi/bang-gia",
      pageUrl,
      "/en/bang-gia",
      "/zh/bang-gia",
    ])
      await raw(guest.request, url, values);
    for (const lang of ["vi", "en", "zh"]) {
      await guest.goto("/" + lang + "/bang-gia");
      await expect(guest.locator(".rate-lines")).toContainText("420.000 VND");
      await audit(guest);
    }
    await guest.goto("/vi/bang-gia");
    await capture(guest, "bang-gia");
    await guest.getByRole("searchbox").fill("kham dinh ky");
    await btn(guest, "Nhận báo giá").first().press("Enter");
    await expect(guest.getByRole("dialog").locator("textarea")).toHaveValue("");
    await expect(guest.locator(".quote-for")).toContainText(canary);
    await expect(
      guest.getByRole("dialog").locator('input[type="tel"]'),
    ).toBeVisible();
    await guest.keyboard.press("Escape");
    await write("price", { ...item(), mode: "PUBLIC", date: "2099-12-01" });
    await raw(guest.request, "/vi/bang-gia", [...values, canary]);
    await write("price", { ...item(), mode: "HIDDEN" });
    await raw(guest.request, "/vi/bang-gia", [...values, canary]);
    await raw(guest.request, pageUrl, [...values, canary]);
    await page.reload();
    await btn(page, "Dịch vụ và giá").click();
    await page.getByRole("searchbox").fill(suffix);
    await page
      .locator(".editor-row")
      .filter({ hasText: name })
      .getByRole("button")
      .click();
    await page.getByRole("checkbox", { name: "Hiện trên website" }).uncheck();
    await btn(page, "Lưu thay đổi").click();
    await expect(
      page.locator(".editor-row").filter({ hasText: name }),
    ).toContainText("Đang ẩn");
    data = await read();
    for (const url of ["/vi", "/vi/dich-vu", "/vi/bang-gia", "/vi/dat-lich"])
      await raw(guest.request, url, [
        ...values,
        canary,
        name,
        service.details.audience,
        "Gói mở rộng " + suffix,
      ]);
    await raw(guest.request, pageUrl, [name, canary], 404);
    await raw(
      guest.request,
      "/vi/dat-lich?dichVu=" + slug,
      [name, canary],
      404,
    );
    const map = await guest.request.get("/sitemap.xml");
    expect((await map.text()).includes(slug)).toBe(false);
    const block = {
      page: "dieu-khoan",
      key: "noi-dung",
      title: "Điều khoản " + suffix,
      text: "Nội dung " + suffix,
      visible: true,
    };
    await write("block", block);
    expect(
      (await (await guest.request.get("/vi/dieu-khoan")).text()).includes(
        block.title,
      ),
    ).toBe(true);
    await page.reload();
    await btn(page, "Dịch vụ và giá").click();
    await btn(page, "Hiển thị").click();
    const toggle = page.getByRole("switch", { name: "Điều khoản" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await capture(page, "hien-thi");
    await audit(page);
    data = await read();
    await raw(guest.request, "/vi/dieu-khoan", [block.title, block.text], 404);
    await show("dieu-khoan", true);
    await write("block", { ...block, visible: false });
    await raw(guest.request, "/vi/dieu-khoan", [block.title, block.text]);
    const article = {
      title: "Bài viết " + suffix,
      slug,
      body: "Bản thảo " + suffix,
      by: "Tác giả " + suffix,
      visible: false,
    };
    const draft = await post(staff.request, {
      action: "article",
      value: article,
      revision: data.revision,
    });
    const publish = {
      ...article,
      id: draft.articles.find((p) => p.slug === slug)!.id,
      visible: true,
    };
    await post(
      staff.request,
      { action: "article", value: publish, revision: draft.revision },
      403,
    );
    const path = "/vi/kien-thuc/" + slug;
    await raw(guest.request, path, [article.body], 404);
    data = await read();
    await write("article", publish);
    await guest.goto(path);
    await expect(guest.locator(".byline")).toContainText(article.by);
    await write("article", { ...publish, visible: false });
    await raw(guest.request, path, [article.body], 404);
  } finally {
    data = await read();
    if (data.hidden.includes("dieu-khoan")) await show("dieu-khoan", true);
    const s = data.services.find((v) => v.slug === slug);
    if (s?.visible) await write("service", { ...s, visible: false });
    const b = data.blocks.find(
      (v) => v.key === "noi-dung" && v.page === "dieu-khoan",
    );
    if (b?.visible) await write("block", { ...b, visible: false });
    const a = data.articles.find((v) => v.slug === slug);
    if (a?.visible)
      await write("article", {
        id: a.id,
        title: a.title,
        slug,
        by: a.by,
        body: a.body,
        visible: false,
      });
    await guestContext.close();
    await staff.close();
  }
});
