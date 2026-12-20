import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import en from "../src/i18n/draft-en.json" with { type: "json" };
import zh from "../src/i18n/draft-zh.json" with { type: "json" };

const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:3105",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 120));
  });
  page.setDefaultTimeout(10000);
  async function select(language) {
    await page.locator("header .language").click();
    await page.getByRole("menuitem", { name: language }).click();
  }
  for (const [locale, name, copy] of [
    ["en", "English (US)", en],
    ["zh", "简体中文", zh],
  ]) {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/vi");
    await select(name);
    await expect(page).toHaveURL("/" + locale);
    await expect(page.locator("html")).toHaveAttribute(
      "lang",
      locale === "en" ? "en-US" : "zh-CN",
    );
    await expect(page.locator("header .language img")).toHaveAttribute(
      "src",
      locale === "en" ? "/us.svg" : "/cn.svg",
    );
    await expect(page.locator(".welcome .lead")).toContainText("Van Thanh Lam");
    if (locale === "zh")
      await page.waitForFunction(() =>
        Array.from(document.fonts).some(
          (font) =>
            font.family.includes("Noto Sans SC") && font.status === "loaded",
        ),
      );
    await expect(page.locator("#bac-si h2")).toHaveText("Van Thanh Lam");
    await expect(page.locator("h1")).toContainText(copy["intro.line1"]);
    await expect(page.locator("h1 span")).toHaveText(copy["intro.line2"]);
    await expect(page.locator("header nav")).toContainText(
      copy["directory.names.gioi-thieu"],
    );
    await expect(page.locator(".mine button")).toHaveText(copy.mine);
    await expect(page.locator(".home-actions .full-chat")).toHaveText(
      copy.chat,
    );
    await expect(page.locator(".home-actions a.primary")).toContainText(
      copy.book,
    );
    for (const width of [360, 390, 640, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 840 });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images]
            .filter((img) => img.loading !== "lazy")
            .map((img) => img.decode()),
        );
        await new Promise(requestAnimationFrame);
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const heading = page.locator("h1");
      const lines = await heading.evaluate((el) =>
        Math.round(
          el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight),
        ),
      );
      expect(lines).toBe(2);
      if (width < 640) {
        const heights = await page
          .locator(".home-actions .quick > :visible")
          .evaluateAll((els) =>
            els.map((el) => el.getBoundingClientRect().height),
          );
        expect(heights.length).toBe(3);
        expect(Math.max(...heights)).toBeLessThanOrEqual(50);
      }
      if ([360, 768, 1280].includes(width)) {
        if (process.env.VTS_CAPTURE_GD7 === "yes") {
          await page.screenshot({
            path: "docs/gd7/home-" + locale + "-" + width + ".png",
            animations: "disabled",
          });
        }
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(
          violations
            .filter((v) => ["serious", "critical"].includes(v.impact))
            .map((v) => v.id),
        ).toEqual([]);
      }
    }
    await page.route(
      "**/api/lich",
      (route) =>
        route.fulfill({
          json: {
            code: "ABC-234-DEF",
            doctor: "Văn Thành Lâm",
            start: Date.UTC(2026, 11, 20, 7),
            status: "CONFIRMED",
            expiresAt: Date.now() + 3600000,
          },
        }),
      { times: 1 },
    );
    await page.locator(".mine button").click();
    await expect(
      page.getByPlaceholder(copy["lookup.placeholder"]),
    ).toBeVisible();
    await page.getByPlaceholder(copy["lookup.placeholder"]).fill("ABC234DEF");
    await page.locator(".lookup button[type=submit]").click();
    await expect(page.locator(".lookup-result")).toContainText("Van Thanh Lam");
    if (locale === "en")
      await expect(page.locator(".lookup-result")).toContainText(
        "2:00 PM · Dec 20, 2026",
      );
    await page.keyboard.press("Escape");
    await page.locator(".home-actions .chat-trigger").click();
    await expect(page.getByPlaceholder(copy["live.placeholder"])).toBeVisible();
    await page.keyboard.press("Escape");
    await page.locator(".home-actions a.primary").click();
    await expect(page.locator("h1")).toHaveText(copy["booking.steps.0"]);
    await expect(page.locator(".with-doctor")).toContainText("Van Thanh Lam");
    await page.getByRole("radio").first().check();
    await page
      .getByRole("button", { name: copy["booking.pickTime"], exact: true })
      .click();
    await expect(page.locator("h1")).toHaveText(copy["booking.steps.1"]);
    await page.setViewportSize({ width: 360, height: 840 });
    await page.locator(".picker").waitFor();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (locale === "en" && (await page.locator(".picks button").count()))
      await expect(page.locator(".picks button").first()).toHaveText(
        /(AM|PM)$/,
      );
    await page.setViewportSize({ width: 1280, height: 840 });
    for (const section of ["bac-si", "gioi-thieu"]) {
      await page.goto("/" + locale + "/" + section);
      await expect(page.locator("main")).toContainText("Van Thanh Lam");
      await expect(page.locator("main")).not.toContainText("Văn Thành Lâm");
    }
    await page.goto("/" + locale + "/bang-gia");
    await expect(page.locator("h1")).toHaveText(
      copy["directory.headers.bang-gia"],
    );
    await select("Tiếng Việt");
    await expect(page).toHaveURL("/vi/bang-gia");
    await expect(page.locator("h1")).toHaveText("Chi phí theo dịch vụ");
    const gone = await page.request.get(
      "/" + locale + "/dich-vu/lab-unavailable",
    );
    expect(gone.status()).toBe(404);
    expect(await gone.text()).toContain(copy["directory.gone"]);
    await page.goto("/vi");
    await expect(page.locator("#bac-si h2")).toHaveText("Văn Thành Lâm");
    console.log(locale, "OK");
  }
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
