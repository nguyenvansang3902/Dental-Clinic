import { expect, test } from "vitest";
import { randomBytes } from "node:crypto";
import {
  permits,
  commands,
  operations,
  mayApplySensitiveChange,
} from "../src/auth/policy";
import {
  correct,
  csrf,
  hashPassword,
  digest,
  seal,
  open,
  factor,
  verifiedStep,
  recoveryCodes,
} from "../src/auth/crypto";
process.env.VTS_ENV = "local";
process.env.VTS_TEST = "1";
process.env.CHECK_MAC_V1 = randomBytes(32).toString("hex");
process.env.CHECK_ENC_V1 = randomBytes(32).toString("hex");
test.each(operations)("Ma trận quyền quản trị • %s", (op) => {
  expect(permits("OWNER", op)).toBe(true);
  expect(permits("ASSOCIATE", op)).toBe(
    [
      "today",
      "sessions",
      "appointments",
      "chat",
      "contacts",
      "notes",
      "drafts",
    ].includes(op),
  );
  expect(permits(null, op)).toBe(false);
  expect(permits("GUEST", op)).toBe(false);
});
test("Từ chối mặc định và xác minh lại thao tác nhạy cảm", () => {
  expect(permits("OWNER", "unknown")).toBe(false);
  for (const op of ["accounts", "prices", "export"] as const) {
    expect(mayApplySensitiveChange("OWNER", op, false)).toBe(false);
    expect(mayApplySensitiveChange("OWNER", op, true)).toBe(true);
    expect(mayApplySensitiveChange("ASSOCIATE", op, true)).toBe(false);
  }
});
test("Tài khoản và yêu cầu không hợp lệ bị từ chối", () => {
  const action = "begin",
    handle = "nhan-vien",
    password = "x".repeat(12);
  expect(commands.safeParse({ action, handle, password }).success).toBe(true);
  for (const data of [
    { password: "x".repeat(11) },
    { password: " ".repeat(12) },
    { role: "OWNER" },
    { action: "register" },
    { handle: "!" },
  ]) {
    expect(
      commands.safeParse({ action, handle, password, ...data }).success,
    ).toBe(false);
  }
  expect(commands.safeParse({ action: "invite", handle }).success).toBe(false);
});
test("Argon2id xác minh đúng mật khẩu", async () => {
  const p = randomBytes(22).toString("hex");
  const encoded = await hashPassword(p);
  expect(encoded.startsWith("$argon2id$")).toBe(true);
  expect(await correct(encoded, p)).toBe(true);
  expect(await correct(encoded, p + "!")).toBe(false);
});
test("Mã hóa có xác thực, kiểm phiên bản khóa và ràng buộc người dùng", () => {
  const secret = factor("test").secret.base32;
  const sealed = seal("one", secret);
  expect(open("one", sealed) === secret).toBe(true);
  expect(() => open("two", sealed)).toThrow();
  sealed[17] ^= 1;
  expect(() => open("one", sealed)).toThrow();
  sealed[0] = 0;
  expect(() => open("one", sealed)).toThrow();
});
test("Cửa sổ xác thực, tách mục đích, CSRF và mã khôi phục", () => {
  const otp = factor("test"),
    time = 1790000000000,
    code = otp.generate({ timestamp: time });
  expect(verifiedStep(otp.secret.base32, code, time)).toBe(
    Math.floor(time / 30000),
  );
  expect(verifiedStep(otp.secret.base32, code, time + 120000)).toBeNull();
  expect(new Set(recoveryCodes()).size).toBe(8);
  expect(digest("session", "same")).not.toEqual(digest("grant", "same"));
  expect(csrf("a", "s", "g")).not.toBe(csrf("a", "t", "g"));
  expect(csrf("a", "s", "g")).not.toBe(csrf("a", "s", "h"));
});
