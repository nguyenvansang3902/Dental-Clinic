import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import { gzipSync, gunzipSync } from "node:zlib";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

export const fingerprint = (bytes) =>
  createHash("sha256").update(bytes).digest("hex");
export const backupId = /^(demo|checks)-v1-\d{4}-\d{2}-\d{2}-[a-f0-9]{16}$/;
export const fileId = /^(?:mysql|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/;
export const localDate = (now = Date.now()) =>
  new Date(now + 7 * 3600000).toISOString().slice(0, 10);
export function expired(id, now = Date.now()) {
  return (
    backupId.test(id) &&
    id.split("-").slice(2, 5).join("-") <= localDate(now - 30 * 86400000)
  );
}
export function validateKeys(keys) {
  assert.equal(keys.length, 3);
  assert.equal(new Set(keys).size, 3);
  for (const key of keys) assert.ok(/^[a-f0-9]{64}$/.test(key));
  return keys;
}

// A separate authenticated record for each file. Never pass unverified plaintext to mysql.
export function wrap(data, key, id, name) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", Buffer.from(key, "hex"), iv);
  c.setAAD(Buffer.from(id + "/" + name));
  const packed = gzipSync(data, { level: 1 });
  const bytes = Buffer.concat([c.update(packed), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), bytes]);
}
export function unwrap(bytes, key, id, name) {
  const c = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(key, "hex"),
    bytes.subarray(0, 12),
  );
  c.setAAD(Buffer.from(id + "/" + name));
  c.setAuthTag(bytes.subarray(12, 28));
  return gunzipSync(Buffer.concat([c.update(bytes.subarray(28)), c.final()]), {
    maxOutputLength: 256 * 1024 * 1024,
  });
}

// Windows DPAPI, current Windows account. The secret travels through a pipe only.
function dpapi(input, save) {
  const op = save ? "Protect" : "Unprotect";
  const ps = `$ErrorActionPreference="Stop"; Add-Type -AssemblyName System.Security; $v=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $b=[System.Security.Cryptography.ProtectedData]::${op}($v,$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Write([Convert]::ToBase64String($b))`;
  const r = spawnSync(
    join(
      process.env.SystemRoot,
      "System32",
      "WindowsPowerShell",
      "v1.0",
      "powershell.exe",
    ),
    ["-NoProfile", "-NonInteractive", "-Command", ps],
    { windowsHide: true, input: input.toString("base64"), timeout: 15000 },
  );
  assert.equal(r.status, 0);
  return Buffer.from(r.stdout.toString(), "base64");
}
export function keyring(scope, env) {
  const home = join(process.env.LOCALAPPDATA, "VTS-Keyring");
  const path = join(home, scope + "-v1.dpapi");
  if (env) {
    const qa = scope === "checks";
    const keys = validateKeys(
      qa
        ? [env.CHECK_ENC_V1, env.CHECK_MAC_V1, env.CHECK_BACKUP_V1]
        : [env.DATA_KEY_V1, env.HMAC_KEY_V1, env.BACKUP_KEY_V1],
    );
    mkdirSync(home, { recursive: true });
    if (!existsSync(path))
      writeFileSync(path, dpapi(Buffer.from(JSON.stringify(keys)), true), {
        flag: "wx",
      });
    assert.deepEqual(keyring(scope), keys);
    return keys;
  }
  return validateKeys(JSON.parse(dpapi(readFileSync(path), false).toString()));
}
