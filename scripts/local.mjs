import { existsSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { parse } from "dotenv";
import { readFileSync } from "node:fs";
const secret = () => randomBytes(32).toString("hex");
if (process.env.NODE_ENV === "production")
  throw Error("Chỉ dùng trên máy phát triển");
if (!existsSync(".env")) {
  const migrate = secret(),
    app = secret();
  writeFileSync(
    ".env",
    [
      "VTS_ENV=local",
      "MYSQL_ROOT_PASSWORD=" + secret(),
      "MIGRATE_PASSWORD=" + migrate,
      "MIGRATION_URL=mysql://vts_migrate:" +
        migrate +
        "@127.0.0.1:33169/vts_demo",
      "DATABASE_URL=mysql://vts_app:" + app + "@127.0.0.1:33169/vts_demo",
      "DATA_KEY_V1=" + secret(),
      "HMAC_KEY_V1=" + secret(),
      "BACKUP_KEY_V1=" + secret(),
      "",
    ].join("\n"),
    { flag: "wx", mode: 0o600 },
  );
}
const env = parse(readFileSync(".env"));
const pass = env.DATABASE_URL?.match(
  /^mysql:\/\/vts_app:([0-9a-f]{64})@127\.0\.0\.1:33169\/vts_demo$/,
)?.[1];
if (!pass || env.VTS_ENV !== "local")
  throw Error("Chưa xác định cấu hình mẫu. Giữ nguyên .env hiện có.");
function compose(args, sql) {
  const r = spawnSync("docker", ["compose", ...args], {
    stdio: sql ? ["pipe", "inherit", "pipe"] : "inherit",
    input: sql,
    env: { ...process.env, ...env },
  });
  if (r.status !== 0)
    throw Error("Kiểm tra Docker Desktop và cấu hình máy phát triển.");
}
compose(["up", "-d", "--wait", "mysql", "mailbox"]);
compose(["cp", "mysql:/var/lib/mysql/public_key.pem", "./mysql-public.pem"]);
compose(
  [
    "exec",
    "-T",
    "mysql",
    "sh",
    "-c",
    'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -u root',
  ],
  `CREATE USER IF NOT EXISTS 'vts_app'@'%' IDENTIFIED BY '${pass}';
GRANT SELECT ON vts_demo.* TO 'vts_app'@'%';`,
);
console.log("MySQL 8.4 • 127.0.0.1:33169 • vts_demo • sẵn sàng");
