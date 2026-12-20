// Run only against this project's two local schemas. No table or data changes.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
const env = parseEnv(readFileSync(".env", "utf8"));
if (env.VTS_ENV !== "local" || process.env.NODE_ENV === "production")
  throw Error("Local only");
const result = spawnSync(
  "docker",
  [
    "--context",
    "desktop-linux",
    "compose",
    "-p",
    "vts-gd2",
    "-f",
    "compose.yaml",
    "exec",
    "-T",
    "mysql",
    "sh",
    "-c",
    'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -u root',
  ],
  {
    windowsHide: true,
    timeout: 20000,
    input:
      "REVOKE IF EXISTS SELECT ON vts_checks.audit_logs FROM 'vts_check_booking'@'%';\n" +
      "REVOKE IF EXISTS SELECT ON vts_demo.audit_logs FROM 'vts_booking'@'%';\n",
  },
);
if (result.status !== 0)
  throw Error("Không cập nhật được quyền nhật ký lịch hẹn.");
