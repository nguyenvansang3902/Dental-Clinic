import { randomInt } from "node:crypto";
import { expect, type Page } from "@playwright/test";

export async function enterContact(page: Page) {
  await expect(
    page.getByText(/Bản mẫu|Chỉ nhập dữ liệu giả|Điền dữ liệu mẫu/i),
  ).toHaveCount(0);
  await page.locator("#name").fill("Khách Mẫu");
  await page
    .locator("#mobile")
    .fill("000" + String(randomInt(10000000)).padStart(7, "0"));
  await page.locator("#email").fill("mau@example.invalid");
}
