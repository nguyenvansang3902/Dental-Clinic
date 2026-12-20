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
import sharp from "sharp";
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
async function testPromotion(page: Page, guest: Page, staff: Page) {
  await btn(page, "Quảng cáo Bảng giá").click();
  const editor = page.locator(".promo-editor");
  const pick = editor.locator('input[type="file"]');
  const submit = btn(page, "Đăng lên Bảng giá");
  const photo = async (w: number, h: number) => ({
    name: "poster.png",
    mimeType: "image/png",
    buffer: await sharp({
      create: { width: w, height: h, channels: 3, background: "#20b8d0" },
    })
      .png()
      .toBuffer(),
  });
  const upload = async (
    req: APIRequestContext,
    file: { name: string; mimeType: string; buffer: Buffer },
  ) => {
    const { csrf } = await (await req.get("/api/quan-tri")).json();
    const { revision } = await post(page.request, { action: "read" });
    return req.post("/api/noi-dung", {
      multipart: { file, description: "Ảnh", revision: String(revision) },
      headers: { origin: "http://127.0.0.1:3107", "x-vts-csrf": csrf },
    });
  };
  const portrait = await photo(540, 675),
    wide = await photo(400, 200);
  expect((await upload(staff.request, portrait)).status()).toBe(403);
  expect((await upload(page.request, wide)).status()).toBe(409);
  expect(
    (
      await upload(page.request, {
        ...portrait,
        buffer: Buffer.from("invalid"),
      })
    ).status(),
  ).toBe(409);
  await pick.setInputFiles(wide);
  await expect(editor.getByRole("alert")).toContainText("chiều cao");
  await expect(submit).toHaveCount(0);
  const description = "Nội dung " + randomUUID();
  await pick.setInputFiles(portrait);
  await audit(page);
  await editor.locator("textarea").fill(description);
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(btn(page, "Ẩn quảng cáo")).toBeVisible();
  await guest.goto("/vi/bang-gia");
  const img = guest.locator(".price-media img");
  await expect(img).toHaveAttribute("alt", description);
  await img.evaluate((e: HTMLImageElement) => e.decode());
  await audit(guest);
  const url = (await img.getAttribute("src")) as string;
  expect((await guest.request.get(url)).headers()["content-type"]).toBe(
    "image/webp",
  );
  await expect(guest.locator(".rate-groups")).toBeVisible();
  for (const width of [360, 768, 1280]) {
    await guest.setViewportSize({ width, height: 820 });
    const rect = await img.boundingBox();
    expect(rect!.width / rect!.height).toBeCloseTo(0.8, 2);
    expect(
      await guest.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await btn(page, "Ẩn quảng cáo").click();
  await expect(btn(page, "Hiện lại quảng cáo")).toBeVisible();
  await raw(guest.request, "/vi/bang-gia", [description, url]);
  expect((await guest.request.get(url)).status()).toBe(404);
  await btn(page, "Hiện lại quảng cáo").click();
  await expect(btn(page, "Ẩn quảng cáo")).toBeVisible();
  expect((await guest.request.get(url)).status()).toBe(200);
  for (const format of ["mp4", "webm"]) {
    const video = await page.evaluate(async (format) => {
      const canvas = document.createElement("canvas");
      canvas.width = 180;
      canvas.height = 320;
      const ctx = canvas.getContext("2d")!;
      const stream = canvas.captureStream(15);
      const recorder = new MediaRecorder(stream, {
        mimeType:
          format === "webm" ? "video/webm;codecs=vp8" : "video/mp4;codecs=vp9",
      });
      const recorded = new Promise<Blob>(
        (resolve) => (recorder.ondataavailable = (e) => resolve(e.data)),
      );
      recorder.start();
      for (const color of ["white", "cyan", "blue"]) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 180, 320);
        await new Promise((r) => setTimeout(r, 150));
      }
      recorder.stop();
      const bytes = await (await recorded).arrayBuffer();
      stream.getTracks().forEach((t) => t.stop());
      return Array.from(new Uint8Array(bytes));
    }, format);
    const fullSize = format === "mp4" && process.env.VTS_LARGE_PROMO === "yes";
    if (fullSize) {
      // A valid MP4 free-space box exercises the full upload path without a large fixture in git.
      const selectSize = (size: number) =>
        pick.evaluate(
          (node, { video, size }) => {
            const input = node as HTMLInputElement;
            const data = new DataTransfer();
            const padding = new Uint8Array(size - video.length);
            new DataView(padding.buffer).setUint32(0, padding.length);
            padding.set([102, 114, 101, 101], 4);
            data.items.add(
              new File([new Uint8Array(video), padding], "full.mp4", {
                type: "video/mp4",
              }),
            );
            input.files = data.files;
            input.dispatchEvent(new Event("change", { bubbles: true }));
          },
          { video, size },
        );
      await selectSize(120 * 1024 * 1024 + 1);
      await expect(editor.getByRole("alert")).toContainText("120 MB");
      await expect(submit).toHaveCount(0);
      await selectSize(120 * 1024 * 1024);
    } else {
      await pick.setInputFiles({
        name: "clip." + format,
        mimeType: "video/" + format,
        buffer: Buffer.from(video),
      });
    }
    await expect(editor.locator("video")).toHaveJSProperty("paused", true);
    await editor.locator("textarea").fill(description);
    await submit.click();
    await expect(btn(page, "Ẩn quảng cáo")).toBeVisible({
      timeout: fullSize ? 45000 : 10000,
    });
    await expect(editor.locator("video")).toHaveJSProperty("paused", true);
    await guest.goto("/vi");
    await guest
      .locator(".bar nav")
      .getByRole("link", { name: "Bảng giá" })
      .click();
    const clip = guest.locator(".price-media video");
    await expect(clip).toBeVisible();
    await expect(clip).toHaveJSProperty("controls", true);
    await expect(clip).toHaveJSProperty("muted", true);
    await expect(clip).toHaveJSProperty("autoplay", true);
    await expect(clip).toHaveJSProperty("loop", true);
    await expect(clip).toHaveJSProperty("paused", false);
    await expect
      .poll(() => clip.evaluate((el: HTMLVideoElement) => el.currentTime))
      .toBeGreaterThan(0);
    await clip.evaluate((el: HTMLVideoElement) => el.pause());
    await expect(clip).toHaveJSProperty("paused", true);
    await guest.reload();
    await expect(clip).toHaveJSProperty("paused", false);
    await expect(clip).toHaveJSProperty("muted", true);
    const src = (await clip.getAttribute("src")) as string;
    const part = await guest.request.get(src, {
      headers: { range: "bytes=0-31" },
    });
    expect(part.status()).toBe(206);
    if (fullSize)
      expect(part.headers()["content-range"]).toBe("bytes 0-31/125829120");
    expect((await part.body()).length).toBe(32);
    expect((await guest.request.get(url)).status()).toBe(404);
    await btn(page, "Ẩn quảng cáo").click();
    await expect(btn(page, "Hiện lại quảng cáo")).toBeVisible();
    expect((await guest.request.get(src)).status()).toBe(404);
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
    const visibleMap = await guest.request.get("/sitemap.xml");
    expect(visibleMap.status()).toBe(200);
    expect(await visibleMap.text()).toContain(pageUrl + "</loc>");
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
    await testPromotion(page, guest, staff);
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
    // Verify the whole publication cycle against a real, mutable CMS field.
    const translatedKey = "block.dieu-khoan.noi-dung.text";
    const getSource = async () => {
      const result = (await post(req, {
        action: "list",
        locale: "en",
      })) as unknown as { rows: import("../../src/i18n/entries").Row[] };
      return result.rows.find((row) => row.key === translatedKey)!;
    };
    const edit = {
      action: "review",
      key: translatedKey,
      locale: "en",
      text: "Clinic terms",
    };
    const source = await getSource();
    const approve = {
      ...edit,
      text: source.pattern.replace("Nội dung", "Clinic terms"),
      stamp: source.stamp,
    };
    await post(req, approve);
    const checkTitle = async (expected: string) => {
      const reply = await guest.request.get("/en/dieu-khoan");
      expect(reply.status()).toBe(200);
      expect((await reply.text()).includes(expected)).toBe(true);
    };
    await checkTitle("Clinic terms " + suffix);
    const changed = "Nội dung mới " + suffix;
    await write("block", { ...block, text: changed });
    const outdated = await getSource();
    expect(outdated.status).toBe("OUTDATED");
    expect(outdated.version).toBe(source.version + 1);
    await post(req, approve, 409);
    await raw(guest.request, "/en/dieu-khoan", ["Clinic terms " + suffix]);
    await checkTitle(changed);
    await write("block", block);
    await raw(guest.request, "/en/dieu-khoan", ["Clinic terms " + suffix]);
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
    const news = "/vi/tin-tuc/" + slug;
    await raw(guest.request, news, [article.body], 404);
    await page.reload();
    await btn(page, "Dịch vụ và giá").click();
    await btn(page, "Bài viết").click();
    const rowPost = page
      .locator(".editor-row")
      .filter({ hasText: article.title });
    await expect(rowPost).toContainText("Kiến thức");
    for (const category of ["health", "offer"]) {
      await rowPost.getByRole("button").click();
      await page.getByLabel("Chuyên mục").selectOption(category);
      await btn(page, "Duyệt và đăng").click();
      await expect(rowPost).toContainText(
        category === "health" ? "Tin y tế" : "Ưu đãi",
      );
      data = await read();
      await raw(guest.request, path, [article.body], 404);
      await guest.goto("/vi/tin-tuc?loai=" + category);
      await guest
        .getByRole("link", { name: article.title, exact: true })
        .click();
      await expect(guest).toHaveURL(news);
      await expect(guest.locator(".reading")).toContainText(article.body);
      await guest.goto(
        "/vi/tin-tuc?loai=" + (category === "offer" ? "health" : "offer"),
      );
      await expect(guest.locator(".news")).not.toContainText(article.title);
    }
    await show("tin-tuc", false);
    await raw(guest.request, news, [article.body], 404);
    await raw(guest.request, "/vi/tin-tuc", [article.body], 404);
    await show("tin-tuc", true);
    await write("article", { ...publish, category: "offer", visible: false });
    await raw(guest.request, news, [article.body], 404);
    await raw(guest.request, path, [article.body], 404);
  } finally {
    data = await read();
    if (data.promotion?.visible)
      data = await post(req, {
        action: "promoVisible",
        revision: data.revision,
        visible: false,
      });
    if (data.hidden.includes("tin-tuc")) await show("tin-tuc", true);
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

test("Menu phòng khám và ô chat trống trên các trang khách", async ({
  page,
}) => {
  for (const width of [360, 768, 1140, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/vi/gioi-thieu");
    const mobile = width < 1140;
    if (mobile) await page.locator(".burger").click();
    const nav = page.locator(mobile ? ".mobile-links" : ".bar nav");
    await expect(nav.locator("a")).toHaveText([
      "Giới thiệu",
      "Dịch vụ",
      "Bảng giá",
      "Kiến thức",
      "Tin tức",
      "Liên hệ",
    ]);
    await nav.getByRole("link", { name: "Tin tức" }).click();
    await expect(page.locator(".news")).toBeVisible();
    await expect(page.locator("body")).not.toContainText(
      /Gợi ý lời nhắn|Bản thử|Bản mẫu/,
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(page).toHaveTitle(/Tin tức và ưu đãi/);
    if (width === 360) await audit(page);
  }
  for (const area of ["bang-gia", "dich-vu", "gioi-thieu", "tin-tuc"]) {
    await page.goto("/vi/" + area);
    await expect(page.locator(".directory-empty blockquote")).toHaveCount(0);
    await page.locator(".catalog-quick .chat-trigger").click();
    await expect(page.getByRole("dialog").locator("textarea")).toHaveValue("");
    await page.keyboard.press("Escape");
  }
});
