import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  lstatSync,
  renameSync,
  writeFileSync,
  copyFileSync,
  constants,
  unlinkSync,
  rmdirSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { parseEnv } from "node:util";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "node:net";
import {
  backupId,
  fileId,
  expired,
  localDate,
  keyring,
  wrap,
  unwrap,
  fingerprint,
} from "./archive.mjs";

const [action, ...args] = process.argv.slice(2);
const scope = args.includes("--checks") ? "checks" : "demo";
const root = resolve("backups");
const replica = join(process.env.LOCALAPPDATA, "VuonTamSmile", "replica");
const dump = [
  "mysqldump",
  "--single-transaction",
  "--quick",
  "--order-by-primary",
  "--skip-comments",
  "--skip-add-drop-table",
  "--skip-add-locks",
  "--hex-blob",
  "--set-gtid-purged=OFF",
  "--no-tablespaces",
  "--default-character-set=utf8mb4",
];
let stage = "initialization";
function docker(params, input, env = {}) {
  const r = spawnSync("docker", ["--context", "desktop-linux", ...params], {
    input,
    env: { ...process.env, ...env },
    maxBuffer: 256 * 1024 * 1024,
    timeout: 180000,
    windowsHide: true,
  });
  assert.equal(r.status, 0);
  return r.stdout;
}
function checkDir(p) {
  const st = lstatSync(p);
  assert.ok(st.isDirectory() && !st.isSymbolicLink());
}
function list(base) {
  if (!existsSync(base)) return [];
  checkDir(base);
  return readdirSync(base)
    .filter((id) => backupId.test(id) && id.startsWith(scope + "-"))
    .map((id) => ({ id, created: lstatSync(join(base, id)).mtimeMs }))
    .sort((a, b) => b.created - a.created)
    .map(({ id }) => id);
}
function verify(base, id, key, partial = false) {
  const dir = join(base, id + (partial ? ".partial" : ""));
  checkDir(dir);
  const read = (name) => {
    const file = join(dir, name + ".gcm");
    assert.ok(lstatSync(file).isFile());
    return unwrap(readFileSync(file), key, id, name);
  };
  const manifest = JSON.parse(read("manifest").toString());
  assert.equal(manifest.id, id);
  assert.ok(manifest.files.mysql);
  const files = Object.keys(manifest.files);
  assert.equal(readdirSync(dir).length, files.length + 1);
  for (const name of files) assert.ok(fileId.test(name));
  return {
    files,
    read(name) {
      const data = read(name);
      assert.equal(fingerprint(data), manifest.files[name]);
      return data;
    },
  };
}
function checkPair(today) {
  stage = "paired archives";
  const latest = (base) =>
    list(base).find((id) => id.startsWith(scope + "-v1-" + today + "-"));
  const id = latest(root);
  if (!id || latest(replica) !== id)
    throw Error("Missing or different backup pair");
  stage = "Windows keyring";
  const env = parseEnv(readFileSync(".env", "utf8"));
  assert.equal(env.VTS_ENV, "local");
  const key = keyring(scope, env, false)[2];
  stage = "verify both copies";
  const primary = verify(root, id, key),
    mirror = verify(replica, id, key);
  assert.deepEqual(primary.files, mirror.files);
  for (const file of primary.files) {
    const first = fingerprint(primary.read(file));
    if (first !== fingerprint(mirror.read(file)))
      throw Error("Archive mismatch");
  }
  return id;
}
function health(ok) {
  const dir = scope === "demo" ? "private" : "private/checks";
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, "backup-status.txt"),
    localDate() + (ok ? " OK" : " ERROR " + stage),
  );
}
function createBackup() {
  const env = parseEnv(readFileSync(".env", "utf8"));
  assert.equal(env.VTS_ENV, "local");
  stage = "Windows keyring";
  const key = keyring(
    scope,
    env,
    !list(root).length && !list(replica).length,
  )[2];
  const id =
    scope + "-v1-" + localDate() + "-" + randomBytes(8).toString("hex");
  const staging = join(root, id + ".partial");
  const mirror = join(replica, id + ".partial");
  for (const base of [root, replica]) {
    mkdirSync(base, { recursive: true });
    checkDir(base);
  }
  mkdirSync(staging);
  const files = {};
  const save = (name, data) => {
    assert.ok(data.length > 0 && data.length <= 256 * 1024 * 1024);
    writeFileSync(join(staging, name + ".gcm"), wrap(data, key, id, name), {
      flag: "wx",
    });
    files[name] = fingerprint(data);
  };
  stage = "MySQL snapshot";
  const user = scope === "demo" ? "vts_migrate" : "vts_checks_migrate";
  const secret = scope === "demo" ? env.MIGRATE_PASSWORD : env.CHECK_MIGRATOR;
  assert.ok(/^[a-f0-9]{64}$/.test(secret));
  save(
    "mysql",
    docker(
      [
        "compose",
        "-p",
        "vts-gd2",
        "-f",
        "compose.yaml",
        "exec",
        "-T",
        "-e",
        "MYSQL_PWD",
        "mysql",
        ...dump,
        "-u",
        user,
        "vts_" + scope,
      ],
      undefined,
      { MYSQL_PWD: secret },
    ),
  );
  stage = "private media";
  const dir = resolve(
    "private",
    scope === "demo" ? "local" : "checks",
    "promotions",
  );
  if (existsSync(dir)) {
    checkDir(dir);
    for (const name of readdirSync(dir)) {
      assert.ok(
        fileId.test(name) &&
          name !== "mysql" &&
          lstatSync(join(dir, name)).isFile(),
      );
      save(name, readFileSync(join(dir, name)));
    }
  }
  save("manifest", Buffer.from(JSON.stringify({ id, files })));
  stage = "replica verification";
  mkdirSync(mirror);
  for (const file of readdirSync(staging))
    copyFileSync(
      join(staging, file),
      join(mirror, file),
      constants.COPYFILE_EXCL,
    );
  for (const base of [root, replica]) {
    const check = verify(base, id, key, true);
    for (const file of check.files) check.read(file);
  }
  renameSync(mirror, join(replica, id));
  renameSync(staging, join(root, id));
  console.log(id, "verified copies: 2, media:", Object.keys(files).length - 2);
  // No deletion by default. Rotation is restricted to authenticated, paired archives.
  if (env.VTS_APPROVE_BACKUP_ROTATION === "30-days") {
    stage = "retention";
    const copies = list(replica);
    for (const old of list(root).filter(
      (x) => expired(x) && copies.includes(x),
    )) {
      const pair = [root, replica].map((base) => verify(base, old, key));
      for (const archive of pair)
        for (const name of archive.files) archive.read(name);
      for (const base of [root, replica]) {
        const folder = join(base, old);
        for (const name of [...pair[0].files, "manifest"])
          unlinkSync(join(folder, name + ".gcm"));
        rmdirSync(folder);
      }
    }
  }
}
async function restore() {
  const base = args.includes("--replica") ? replica : root;
  const id = args.find((s) => !s.startsWith("--")) ?? list(base)[0];
  assert.ok(id && backupId.test(id) && id.startsWith(scope + "-"));
  stage = "recover keys";
  const [data, mac, key] = keyring(scope);
  stage = "authenticate archive";
  const archive = verify(base, id, key);
  const sql = archive.read("mysql");
  const name = "vts-restore-" + randomBytes(8).toString("hex");
  const keep = args.includes("--keep");
  const password = randomBytes(32).toString("hex");
  stage = "isolated mysql";
  const container = docker(
    [
      "run",
      "--pull=never",
      "--rm",
      "-d",
      "--network=none",
      "--tmpfs",
      "/var/lib/mysql:rw,size=768m",
      "--name",
      name,
      "-e",
      "MYSQL_ROOT_PASSWORD",
      "-e",
      "MYSQL_DATABASE=vts_restore",
      "mysql:8.4.11",
      "--default-time-zone=+00:00",
    ],
    undefined,
    { MYSQL_ROOT_PASSWORD: password },
  )
    .toString()
    .trim();
  assert.match(container, /^[a-f0-9]{64}$/);
  const exec = (params, input) =>
    docker(["exec", "-i", "-e", "MYSQL_PWD", container, ...params], input, {
      MYSQL_PWD: password,
    });
  const mysql = [
    "mysql",
    "--binary-mode",
    "--default-character-set=utf8mb4",
    "-N",
    "-B",
    "-u",
    "root",
    "vts_restore",
  ];
  const select = (q) =>
    exec(mysql, q + ";\n")
      .toString()
      .trim();
  let ready = false;
  try {
    for (let i = 0; i < 90; i++) {
      await delay(1000);
      if (exec(["cat", "/proc/1/comm"]).toString().trim() === "mysqld") {
        try {
          if (select("SELECT 1") === "1") break;
        } catch {
          continue;
        }
      }
    }
    stage = "import into temporary server";
    exec(mysql, sql);
    stage = "compare full SQL export";
    const copy = exec([...dump, "-u", "root", "vts_restore"]);
    // MySQL 8.4 may re-emit the charset already implied by a column collation.
    // Only canonicalize column declarations. INSERTs remain byte-for-byte identical.
    const canonicalDump = (bytes) =>
      fingerprint(
        bytes
          .toString("latin1")
          .replace(
            /^(  `[a-z_0-9]+` [a-z]+(?:\([a-zA-Z_0-9,']+\))?) CHARACTER SET utf8mb4 COLLATE utf8mb4_/gm,
            "$1 COLLATE utf8mb4_",
          ),
      );
    assert.equal(canonicalDump(copy), canonicalDump(sql));
    stage = "restore media";
    exec(["mkdir", "/tmp/promotions"]);
    for (const file of archive.files.filter((f) => f !== "mysql")) {
      const bytes = archive.read(file);
      const target = "/tmp/promotions/" + file;
      exec(["sh", "-c", 'cat > "$1"', "restore", target], bytes);
      assert.equal(
        exec(["sha256sum", target]).toString().split(" ")[0],
        fingerprint(bytes),
      );
    }
    if (scope === "checks") {
      stage = "recover synthetic records";
      const fixture = {
        data,
        mac,
        contact: select(
          "SELECT id,HEX(phone_enc),phone_hmac FROM contacts ORDER BY id LIMIT 1",
        ),
        message: select(
          "SELECT id,HEX(body_enc) FROM messages ORDER BY id LIMIT 1",
        ),
        photo: select(
          "SELECT id,HEX(data_enc) FROM attachments WHERE data_enc IS NOT NULL ORDER BY id LIMIT 1",
        ),
      };
      const proof = spawnSync(
        process.execPath,
        ["--import", "tsx", "scripts/recovery-proof.ts"],
        {
          windowsHide: true,
          input: JSON.stringify(fixture),
          stdio: ["pipe", "ignore", "ignore"],
          timeout: 20000,
        },
      );
      assert.equal(proof.status, 0);
      console.log("Recovered synthetic contact, phone HMAC, message and photo");
    }
    const counts = select(
      "SELECT (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE()),(SELECT COUNT(*) FROM appointments),(SELECT COUNT(*) FROM messages),(SELECT COUNT(*) FROM attachments)",
    );
    console.log(
      "Verified full dump, tables / appointments / messages / attachments:",
      counts,
      "media:",
      archive.files.length - 1,
    );
    ready = true;
    if (keep) console.log("Isolated container:", name);
  } finally {
    if (!ready || !keep) docker(["stop", container]);
  }
}
async function watch() {
  mkdirSync("private", { recursive: true });
  const lock = createServer();
  const owner = await new Promise((ok) => {
    lock.once("error", () => ok(false));
    lock.listen(String.raw`\\.\pipe\vts-local-backup-3105`, () => ok(true));
  });
  if (!owner) return;
  try {
    let last = "",
      lastCheck = 0;
    while (true) {
      const response = await fetch("http://127.0.0.1:3105/vi", {
        signal: AbortSignal.timeout(20000),
        redirect: "error",
      }).catch(() => null);
      if (!response) return;
      if (!response.ok) {
        await delay(60000);
        continue;
      }
      if (!(await response.text()).includes("Vươn Tầm Smile")) return;
      const today = localDate();
      if (last !== today || Date.now() - lastCheck >= 3600000) {
        try {
          if (
            !list(root).some(
              (id) =>
                id.startsWith("demo-v1-" + today + "-") &&
                existsSync(join(replica, id)),
            )
          )
            createBackup();
          checkPair(today);
          last = today;
          lastCheck = Date.now();
          health(true);
        } catch {
          health(false);
        }
      }
      await delay(60000);
    }
  } finally {
    lock.close();
  }
}
try {
  assert.ok(
    process.env.NODE_ENV !== "production" && process.platform === "win32",
  );
  if (
    (action === "backup" || action === "verify") &&
    args.every((a) => a === "--checks")
  ) {
    if (action === "backup") createBackup();
    console.log(checkPair(localDate()), "verified pair and Windows keyring");
    health(true);
  } else if (
    action === "restore" &&
    args.every(
      (a) =>
        ["--checks", "--replica", "--keep"].includes(a) || backupId.test(a),
    ) &&
    args.filter((a) => backupId.test(a)).length <= 1
  )
    await restore();
  else if (action === "watch" && !args.length) await watch();
  else throw Error();
} catch {
  if (
    (action === "verify" || action === "backup") &&
    stage !== "initialization"
  )
    health(false);
  console.error("VTS backup failed at", stage);
  process.exitCode = 1;
}
