import "dotenv/config";
import { db, disconnect, testing } from "../src/auth/db";
import assert from "node:assert/strict";
async function run() {
  if (process.env.NODE_ENV === "production" || process.env.VTS_ENV !== "local")
    throw Error();
  const app = db();
  const [who] = await app.$queryRaw<
    { database_name: string }[]
  >`SELECT DATABASE() AS database_name`;
  assert.equal(who.database_name, testing() ? "vts_checks" : "vts_demo");
  const rows = await app.$queryRaw<Record<string, string>[]>`SHOW GRANTS`;
  const grants = rows.map((r) =>
    String(Object.values(r)[0]).replaceAll(String.fromCharCode(96), ""),
  );
  const log = grants.filter((s) => s.includes(".audit_logs ")).join(" ");
  assert(
    log.includes("SELECT") &&
      log.includes("INSERT") &&
      !/ALL PRIVILEGES|UPDATE|DELETE|GRANT OPTION/.test(log),
  );
  assert(
    grants.every(
      (s) =>
        /^GRANT USAGE /.test(s) ||
        (!/\*|ALL PRIVILEGES|DELETE|GRANT OPTION/.test(s) &&
          /\.(users|sessions|audit_logs|login_challenges|recovery_codes) TO /.test(
            s,
          )),
    ),
  );
  console.log(
    who.database_name +
      " • Quyền chỉ trong 5 bảng xác thực. Nhật ký chỉ SELECT và INSERT.",
  );
}
run()
  .catch(() => {
    console.error("Quyền chưa khớp cấu hình hoặc chưa kết nối được.");
    process.exitCode = 1;
  })
  .finally(disconnect);
