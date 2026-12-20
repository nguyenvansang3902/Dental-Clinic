import { test, expect } from "vitest";
import { randomBytes } from "node:crypto";
import {
  backupId,
  wrap,
  unwrap,
  validateKeys,
  expired,
  localDate,
} from "../scripts/archive.mjs";

test("GĐ8 • từ chối sửa tệp, sai khóa hoặc tráo tệp trước khi nhập", () => {
  const key = randomBytes(32).toString("hex");
  const id = "checks-v1-2026-12-20-1234567890abcdef";
  const raw = Buffer.from("VTS • nội dung thử");
  const packed = wrap(raw, key, id, "mysql");
  expect(unwrap(packed, key, id, "mysql")).toEqual(raw);
  expect(packed.includes(raw)).toBe(false);
  expect(() => unwrap(packed, key, id, "manifest")).toThrow();
  expect(() => unwrap(packed, key, id + "x", "mysql")).toThrow();
  expect(() =>
    unwrap(packed, randomBytes(32).toString("hex"), id, "mysql"),
  ).toThrow();
  packed[30] ^= 1;
  expect(() => unwrap(packed, key, id, "mysql")).toThrow();
  expect(() => validateKeys([key, key, key])).toThrow();
  expect(backupId.test("../" + id)).toBe(false);
});
test("GĐ8 • đúng 30 ngày theo giờ Việt Nam, không chọn thư mục lạ", () => {
  const id = "demo-v1-2026-12-01-abcdef1234567890";
  const at = Date.parse("2026-12-30T17:00:00Z");
  expect(localDate(at)).toBe("2026-12-31");
  expect(expired(id, at - 1)).toBe(false);
  expect(expired(id, at)).toBe(true);
  expect(expired(id + ".partial", at)).toBe(false);
});
