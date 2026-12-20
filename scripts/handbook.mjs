import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

mkdirSync("output/pdf", { recursive: true });
const browser = await chromium.launch();
try {
  for (const [query, file] of [["", "Chu-phong-kham"], ["?staff", "Bac-si-phu"]]) {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(resolve("HUONG-DAN.html")).href + query);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, img => img.decode()));
    });
    assert.equal(await page.locator("#nhap").count(), query ? 1 : 0);
    assert.equal(await page.locator("#tai-khoan").count(), query ? 0 : 1);
    assert.equal(await page.locator("#canh-bao").count(), query ? 0 : 1);
    const count = await page.locator("article").count();
    assert.equal(count, await page.locator("nav a").count());
    assert.equal(count, await page.locator("article img").count());
    for (const width of [360, 768, 940, 1280]) {
      await page.setViewportSize({width, height: 800});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), file + " overflow " + width);
    }
    await page.emulateMedia({media: "print"});
    const overflow = await page.evaluate(() => {
      document.querySelectorAll("a").forEach(a => a.removeAttribute("href"));
      return [...document.querySelectorAll("article")].filter(el => el.scrollHeight > el.clientHeight + 2).map(el => el.id);
    });
    assert.deepEqual(overflow, []);
    await page.pdf({path: "output/pdf/" + file + ".pdf", printBackground:true, preferCSSPageSize:true, tagged:true, outline:true});
    console.log(file, count);
    await page.close();
  }
} finally {
  await browser.close();
}
