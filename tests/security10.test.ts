import { expect, test, vi, afterEach } from "vitest";
import { randomBytes } from "node:crypto";
import { separateKeys } from "../scripts/archive.mjs";
import { productionPool } from "../src/auth/db";
import { limiter, concurrent } from "../src/auth/limits";
import { backupState } from "../src/auth/health";
import { checkGrants } from "../scripts/grants";

afterEach(() => vi.unstubAllEnvs());
const fresh = () => randomBytes(32).toString("hex");
function mock() {
  vi.stubEnv("VTS_ENV", "local");
  vi.stubEnv("VTS_TEST", "1");
  vi.stubEnv("CHECK_MAC_V1", fresh());
}

test("GĐ10A • giới hạn cục bộ có thời hạn và không tăng bộ nhớ vô hạn", () => {
  mock();
  const spend = limiter(2);
  expect(spend("a", 1, 10)).toBe(true);
  expect(spend("a", 1, 11)).toBe(false);
  expect(spend("b", 1, 12)).toBe(true);
  expect(spend("c", 1, 13)).toBe(false);
  expect(spend("c", 1, 60010)).toBe(true);
});
test("GĐ10A • giải phóng kết nối một lần và giữ chỗ cho phiên khác", () => {
  mock();
  const enter = concurrent(2, 1);
  const release = enter("a")!;
  expect(enter("a")).toBeNull();
  expect(enter("b")).toBeTypeOf("function");
  expect(enter("c")).toBeNull();
  release();
  release();
  expect(enter("c")).toBeTypeOf("function");
  expect(enter("d")).toBeNull();
});
test("GĐ10A • tách sáu khóa theo nhiệm vụ và kho dữ liệu", () => {
  const settings = {
    DATA_KEY_V1: fresh(),
    HMAC_KEY_V1: fresh(),
    BACKUP_KEY_V1: fresh(),
    CHECK_ENC_V1: fresh(),
    CHECK_MAC_V1: fresh(),
    CHECK_BACKUP_V1: fresh(),
  };
  expect(separateKeys(settings).checks).toHaveLength(3);
  expect(() =>
    separateKeys({ ...settings, CHECK_BACKUP_V1: settings.DATA_KEY_V1 }),
  ).toThrow("Separate keys");
  expect(() => separateKeys({ ...settings, CHECK_ENC_V1: "" })).toThrow(
    "Invalid key",
  );
});
test("GĐ10A • trạng thái sao lưu cũ hoặc lỗi không được báo đã kiểm tra", () => {
  const now = Date.parse("2026-12-20T17:01:00Z");
  const today = "2026-12-21 OK";
  expect(backupState(today, now, now)).toBe("verified");
  expect(backupState(today, now - 91 * 60000, now)).toBe("stale");
  expect(backupState("2026-12-20 OK", now, now)).toBe("stale");
  expect(backupState("2026-12-21 ERROR backup", now, now)).toBe("error");
  expect(backupState(today, now + 1, now)).toBe("stale");
});
test("GĐ10A • không dùng tài khoản xác thực thay cho ứng dụng khác", () => {
  const url = (name: string) =>
    "mysql://" + name + ":" + fresh() + "@localhost/test";
  const env = {
    AUTH_DATABASE_URL: url("identity"),
    BOOKING_DATABASE_URL: url("booking"),
  };
  expect(productionPool("booking", env)).toBe(env.BOOKING_DATABASE_URL);
  expect(() => productionPool("content", env)).toThrow();
  expect(() =>
    productionPool("chat", { ...env, CHAT_DATABASE_URL: url("identity") }),
  ).toThrow();
  expect(() =>
    productionPool("booking", { BOOKING_DATABASE_URL: url("root") }),
  ).toThrow();
});
test("GĐ10A • kiểm đủ quyền từng cột, từ chối quyền ngoài phạm vi", () => {
  const grants = [
    "SELECT, INSERT ON vts_checks.audit_logs",
    "SELECT, INSERT, UPDATE (used_utc, setup_enc) ON vts_checks.login_challenges",
    "SELECT, INSERT, UPDATE (used_utc) ON vts_checks.recovery_codes",
    "SELECT, INSERT, UPDATE (last_utc, revoked_utc) ON vts_checks.sessions",
    "SELECT, INSERT, UPDATE (active, auth_version, failed, invite_until, locked_until, password_hash, totp_enc, totp_step) ON vts_checks.users",
  ].map((s) => "GRANT " + s + " TO vts_check_id@%");
  expect(checkGrants("identity", true, grants)).toBe(true);
  expect(checkGrants("identity", false, grants)).toBe(false);
  expect(checkGrants("identity", true, grants.slice(1))).toBe(false);
  expect(
    checkGrants(
      "identity",
      true,
      grants.map((s) => s.replace("last_utc", "user_id")),
    ),
  ).toBe(false);
  expect(
    checkGrants(
      "identity",
      true,
      grants.map((s) => s.replace("INSERT ON", "INSERT, UPDATE ON")),
    ),
  ).toBe(false);
  expect(
    checkGrants("identity", true, [
      ...grants,
      "GRANT SELECT ON vts_checks.* TO vts_check_id@%",
    ]),
  ).toBe(false);
});
