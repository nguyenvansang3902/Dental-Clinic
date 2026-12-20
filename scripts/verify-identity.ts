import "dotenv/config";
import {
  db,
  chatDb,
  calendarDb,
  contentDb,
  disconnect,
  testing,
} from "../src/auth/db";
import { checkGrants } from "./grants";
async function run() {
  if (process.env.NODE_ENV === "production" || process.env.VTS_ENV !== "local")
    throw Error();
  const schema = testing() ? "vts_checks" : "vts_demo";
  for (const [role, connect] of [
    ["identity", db],
    ["chat", chatDb],
    ["booking", calendarDb],
    ["content", contentDb],
  ] as const) {
    const app = connect();
    const [who] = await app.$queryRaw<
      { database_name: string }[]
    >`SELECT DATABASE() AS database_name`;
    const rows = await app.$queryRaw<Record<string, string>[]>`SHOW GRANTS`;
    if (
      who.database_name !== schema ||
      !checkGrants(
        role,
        testing(),
        rows.map((r) => String(Object.values(r)[0])),
      )
    ) {
      console.error("Cần kiểm tra quyền", schema, role);
      throw Error();
    }
  }
  console.log(
    schema +
      " • Đúng quyền 4 tài khoản. Chỉ xác thực đọc được nhật ký. Cả 4 chỉ được ghi thêm.",
  );
}
run()
  .catch(() => {
    console.error("Quyền chưa khớp cấu hình hoặc chưa kết nối được.");
    process.exitCode = 1;
  })
  .finally(disconnect);
