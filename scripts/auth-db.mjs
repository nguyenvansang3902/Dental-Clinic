import { readFileSync, appendFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { parse } from "dotenv";
const env = parse(readFileSync(".env"));
if (
  process.env.NODE_ENV === "production" ||
  env.VTS_ENV !== "local" ||
  !/^mysql:\/\/vts_migrate:[a-f0-9]{64}@127\.0\.0\.1:33169\/vts_demo$/.test(
    env.MIGRATION_URL,
  )
)
  throw Error("Chỉ dùng cho Docker cục bộ của dự án.");
function getKey(key) {
  if (!Object.hasOwn(env, key)) {
    env[key] = randomBytes(32).toString("hex");
    appendFileSync(".env", "\n" + key + "=" + env[key] + "\n");
  }
  if (!/^[0-9a-f]{64}$/.test(env[key]))
    throw Error("Kiểm tra cấu hình quyền nội bộ");
  return env[key];
}
function runSql(sql) {
  const result = spawnSync(
    "docker",
    [
      "compose",
      "exec",
      "-T",
      "mysql",
      "sh",
      "-c",
      'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -u root',
    ],
    { input: sql, env: { ...process.env, ...env } },
  );
  if (result.status !== 0)
    throw Error(
      "Không thiết lập được quyền MySQL. Kiểm tra container của dự án.",
    );
}
const testPass = getKey("CHECK_MIGRATOR");
const main = getKey("AUTH_PASSWORD"),
  qa = getKey("CHECK_PASSWORD");
getKey("CHECK_ENC_V1");
getKey("CHECK_MAC_V1");
getKey("CHECK_BACKUP_V1");
runSql(`CREATE DATABASE IF NOT EXISTS vts_checks CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER IF NOT EXISTS 'vts_checks_migrate'@'%' IDENTIFIED BY '${testPass}';
GRANT ALL PRIVILEGES ON vts_checks.* TO 'vts_checks_migrate'@'%';`);
const result = spawnSync(
  process.execPath,
  ["node_modules/prisma/build/index.js", "migrate", "deploy"],
  {
    env: {
      ...process.env,
      MIGRATION_URL:
        "mysql://vts_checks_migrate:" +
        testPass +
        "@127.0.0.1:33169/vts_checks",
    },
    stdio: "inherit",
  },
);
if (result.status !== 0)
  throw Error("Chưa áp dụng được thay đổi vào kho kiểm thử.");
for (const [name, user, password] of [
  ["vts_demo", "vts_identity", main],
  ["vts_checks", "vts_check_id", qa],
]) {
  const account = "'" + user + "'@'%'";
  runSql(`CREATE USER IF NOT EXISTS ${account} IDENTIFIED BY '${password}';
 GRANT SELECT,INSERT,UPDATE (failed,locked_until,invite_until,auth_version,password_hash,totp_enc,totp_step,active) ON ${name}.users TO ${account};
 GRANT SELECT,INSERT,UPDATE (last_utc,revoked_utc) ON ${name}.sessions TO ${account};
 GRANT SELECT,INSERT,UPDATE (used_utc,setup_enc) ON ${name}.login_challenges TO ${account};
 GRANT SELECT,INSERT,UPDATE (used_utc) ON ${name}.recovery_codes TO ${account};
 GRANT SELECT,INSERT ON ${name}.audit_logs TO ${account};`);
}
console.log(
  "Đã cấp quyền xác thực tách biệt cho vts_demo và vts_checks. Nhật ký chỉ đọc và thêm.",
);
for (const [schema, user, key] of [
  ["vts_demo", "vts_booking", "BOOKING_PASSWORD"],
  ["vts_checks", "vts_check_booking", "CHECK_BOOKING_PASSWORD"],
]) {
  const acc = "'" + user + "'@'%'";
  const grants = [
    ["SELECT", "staff", "services", "service_staff"],
    ["SELECT (id, closed_utc)", "conversations"],
    ["SELECT, UPDATE (active)", "chairs"],
    ["SELECT, INSERT, UPDATE (retired)", "working_hours"],
    [
      "SELECT, INSERT",
      "time_off",
      "contacts",
      "consents",
      "booking_requests",
      "appointment_events",
    ],
    ["INSERT", "audit_logs"],
    ["SELECT, INSERT, DELETE", "appointment_slots"],
    ["SELECT, INSERT, UPDATE (revoked_utc, expires_utc)", "appointment_links"],
    ["SELECT, INSERT, UPDATE (attempts, delivered_utc)", "deliveries"],
    ["SELECT, INSERT, UPDATE (info_enc, owner)", "push_devices"],
    ["SELECT, UPDATE (value,actor_id,updated_utc)", "settings"],
    [
      "SELECT, INSERT, UPDATE (start_utc,end_utc,blocked_until_utc,lead_staff_id,status,revision,needs_notice,recall_due_utc)",
      "appointments",
    ],
  ];
  runSql(
    "CREATE USER IF NOT EXISTS " +
      acc +
      " IDENTIFIED BY '" +
      getKey(key) +
      "';\n" +
      grants
        .map(([priv, ...tables]) =>
          tables
            .map(
              (table) =>
                "GRANT " +
                priv +
                " ON " +
                schema +
                "." +
                table +
                " TO " +
                acc +
                ";",
            )
            .join("\n"),
        )
        .join("\n"),
  );
}
for (const [schema, user, key] of [
  ["vts_demo", "vts_chat", "CHAT_PASSWORD"],
  ["vts_checks", "vts_check_chat", "CHECK_CHAT_PASSWORD"],
]) {
  const account = "'" + user + "'@'%'";
  runSql(`CREATE USER IF NOT EXISTS ${account} IDENTIFIED BY '${getKey(key)}';
  GRANT SELECT, INSERT, UPDATE (label,closed_utc,last_read_utc,first_reply_utc,last_guest_utc,last_reply_utc,last_note_utc,updated_utc,callback_enc,callback_due_utc,locale) ON ${schema}.conversations TO ${account};
  GRANT SELECT, INSERT ON ${schema}.messages TO ${account};
  GRANT SELECT, INSERT ON ${schema}.attachments TO ${account};
  GRANT SELECT (id,token_hash,conversation_id,scope,expires_utc,revoked_utc), INSERT (id,token_hash,scope,conversation_id,expires_utc,last_utc) ON ${schema}.sessions TO ${account};
  GRANT SELECT, UPDATE (value,actor_id,updated_utc) ON ${schema}.settings TO ${account};
  GRANT SELECT (conversation_id,code,start_utc,status,id,created_utc) ON ${schema}.appointments TO ${account};
  GRANT SELECT (id,appointment_id,event_type,created_utc) ON ${schema}.appointment_events TO ${account};
  GRANT INSERT ON ${schema}.audit_logs TO ${account};
  GRANT INSERT (id,chat_message_id,kind) ON ${schema}.deliveries TO ${account};`);
}
for (const [schema, user, key] of [
  ["vts_demo", "vts_content", "CONTENT_PASSWORD"],
  ["vts_checks", "vts_check_content", "CHECK_CONTENT_PASSWORD"],
]) {
  const a = "'" + user + "'@'%'";
  const tables = [
    "price_items",
    "posts",
    "content_blocks",
    "services",
    "service_staff",
  ];
  runSql(`CREATE USER IF NOT EXISTS ${a} IDENTIFIED BY '${getKey(key)}';
 ${tables.map((table) => "GRANT SELECT, INSERT, UPDATE ON " + schema + "." + table + " TO " + a + ";").join("\n")}
 GRANT SELECT, INSERT ON ${schema}.price_history TO ${a};
 GRANT SELECT (id,handle) ON ${schema}.users TO ${a};
 GRANT SELECT (id,code,active) ON ${schema}.staff TO ${a};
 GRANT SELECT, UPDATE (value,actor_id,updated_utc) ON ${schema}.settings TO ${a};
 GRANT SELECT, INSERT, UPDATE ON ${schema}.translations TO ${a};
 GRANT INSERT ON ${schema}.audit_logs TO ${a};`);
}
if (!env.VTS_SMTP_PORT)
  appendFileSync(
    ".env",
    "\nVTS_SMTP_HOST=127.0.0.1\nVTS_SMTP_PORT=3109\nVTS_TEAM=owner@example.invalid,assistant@example.invalid\n",
  );
// Previous installations could also read the entire audit trail from booking.
await import("./booking-grants.mjs");
// Replace the old demo-wide reader grant with the tables used by db:verify.
runSql(`
SET @allowed=(SELECT COUNT(*) FROM information_schema.schema_privileges WHERE grantee=CONCAT(CHAR(39),'vts_app',CHAR(39),'@',CHAR(39),'%',CHAR(39)) AND table_schema='vts_demo' AND privilege_type='SELECT');
SET @stmt=IF(@allowed>0,"REVOKE SELECT ON vts_demo.* FROM 'vts_app'@'%'","SELECT 1");
PREPARE read_scope FROM @stmt;
EXECUTE read_scope;
DEALLOCATE PREPARE read_scope;
GRANT SELECT ON vts_demo.services TO 'vts_app'@'%';
GRANT SELECT ON vts_demo.service_staff TO 'vts_app'@'%';
GRANT SELECT ON vts_demo.staff TO 'vts_app'@'%';
GRANT SELECT ON vts_demo.chairs TO 'vts_app'@'%';
GRANT SELECT (id) ON vts_demo.appointment_slots TO 'vts_app'@'%';
`);
