import { expect, test } from "@playwright/test";

test("GĐ8 · metadata chỉ chứa URL công khai, đúng ngôn ngữ", async ({
  page,
  baseURL,
}) => {
  for (const [locale, og] of Object.entries({
    vi: "vi_VN",
    en: "en_US",
    zh: "zh_CN",
  })) {
    const url = baseURL + "/" + locale;
    await page.goto(url + "?utm_source=canary");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      url,
    );
    await expect(page.locator('link[hreflang="en-US"]')).toHaveAttribute(
      "href",
      baseURL + "/en",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      url,
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      og,
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /\S/,
    );
    const data = JSON.parse(
      await page.locator('script[type="application/ld+json"]').innerText(),
    );
    expect(data).toMatchObject({ "@type": "Dentist", url });
    expect(data).not.toHaveProperty("aggregateRating");
    expect(data).not.toHaveProperty("address");
    expect(JSON.stringify(data)).not.toContain("canary");
  }
});

test("GĐ8 · sơ đồ trang loại luồng riêng tư, máy thử chặn lập chỉ mục", async ({
  request,
  baseURL,
}) => {
  const map = await request.get("/sitemap.xml");
  expect(map.status()).toBe(200);
  const xml = await map.text();
  for (const code of ["vi", "en", "zh"])
    expect(xml).toContain("<loc>" + baseURL + "/" + code + "</loc>");
  expect(xml).toContain('hreflang="en-US"');
  expect(xml).not.toMatch(/\/(?:quan-tri|api|dat-lich|lich-hen|lab-)/);
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Disallow: /",
  );
});

test("GĐ8 · lịch riêng tư không lưu đệm và nonce đổi theo phản hồi", async ({
  request,
}) => {
  const nonces = new Set<string>();
  for (const path of ["/vi/dat-lich", "/vi/lich-hen", "/vi/dat-lich"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const h = response.headers();
    expect(h["cache-control"]).toContain("no-store");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("no-referrer");
    expect(h["x-robots-tag"]).toContain("noindex");
    const csp = h["content-security-policy"];
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("script-src-attr 'none'");
    const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
    expect(nonce).toBeTruthy();
    expect(await response.text()).toContain('nonce="' + nonce + '"');
    nonces.add(nonce!);
  }
  expect(nonces.size).toBe(3);
});
