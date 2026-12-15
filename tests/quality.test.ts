import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { labels, locales, alternatives, isLocale } from "../src/i18n/locales";
import { sample, contact } from "../src/ui/demo";
import original from "../src/i18n/original.json";
import { selectMessages } from "../src/i18n/content";
test("Bản nháp, quá hạn và lệch phiên bản đều dùng tiếng Việt", () => {
  const source = original.version,
    content = { ...original, home: "Test only" };
  expect(selectMessages()).toBe(original);
  for (const status of ["DRAFT", "OUTDATED"] as const)
    expect(selectMessages({ source, status, content })).toBe(original);
  expect(
    selectMessages({ source: source - 1, status: "REVIEWED", content }),
  ).toBe(original);
  expect(selectMessages({ source, status: "REVIEWED", content })).toBe(content);
});
test("Nhãn hệ thống đủ khóa ở ba ngôn ngữ, nội dung tiếng Việt có một bản gốc", () => {
  for (const l of locales) {
    expect(Object.keys(labels[l])).toEqual(Object.keys(labels.vi));
    expect(Object.values(labels[l]).every((v) => v.trim())).toBe(true);
  }
  expect(original.booking.steps).toHaveLength(5);
  expect(isLocale("fr")).toBe(false);
  expect(alternatives("/dat-lich").languages["zh-CN"]).toBe("/zh/dat-lich");
});
test("Thông tin mẫu, số quốc tế, báo lỗi và người giám hộ", () => {
  const demo = {
    name: "Mẫu",
    mobile: sample.phone,
    email: sample.email,
    note: "",
    relative: false,
    child: false,
    guardian: "",
    relation: "",
  };
  expect(contact.safeParse(demo).success).toBe(true);
  expect(
    contact.safeParse({ ...demo, mobile: "+1 202-555-0100" }).success,
  ).toBe(true);
  for (const patch of [
    { name: " " },
    { mobile: "x" },
    { email: "abc" },
    { relative: true, child: true },
  ])
    expect(contact.safeParse({ ...demo, ...patch }).success).toBe(false);
  expect(
    contact.safeParse({
      ...demo,
      relative: true,
      child: true,
      guardian: "Người Mẫu",
      relation: "Mẹ",
    }).success,
  ).toBe(true);
});
test("Giữ bảng màu và tương phản chữ nút, nhãn và nền", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  const lum = (name: string) => {
    const hex = css.match(
      new RegExp("--color-" + name + ":\\s*#([a-f0-9]{6})", "i"),
    )![1];
    return hex.match(/../g)!.reduce((sum, x, i) => {
      const n = parseInt(x, 16) / 255;
      return (
        sum +
        [0.2126, 0.7152, 0.0722][i] *
          (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  };
  for (const [bg, fg] of [
    ["surface", "deep"],
    ["ice", "deep"],
    ["aqua", "ink"],
    ["ice", "muted"],
    ["surface", "warning"],
    ["surface", "success"],
    ["surface", "danger"],
  ])
    expect((lum(bg) + 0.05) / (lum(fg) + 0.05)).toBeGreaterThanOrEqual(4.5);
});
