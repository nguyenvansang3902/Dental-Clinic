import {
  randomBytes,
  createCipheriv,
  createDecipheriv,
  createHmac,
  timingSafeEqual,
} from "node:crypto";
import { TOTP, Secret } from "otpauth";
import { hash, verify, argon2id } from "argon2";
import { testing } from "./db";
import original from "../i18n/original.json";

function key(secret: "mac" | "enc") {
  const value =
    process.env[
      testing()
        ? secret === "mac"
          ? "CHECK_MAC_V1"
          : "CHECK_ENC_V1"
        : secret === "mac"
          ? "HMAC_KEY_V1"
          : "DATA_KEY_V1"
    ];
  if (!value || !/^[a-f0-9]{64}$/.test(value)) throw Error("Missing key");
  return Buffer.from(value, "hex");
}
export const token = () => randomBytes(32).toString("base64url");
export function digest(domain: string, value: string) {
  return createHmac("sha256", key("mac"))
    .update(JSON.stringify([domain, value]))
    .digest("hex");
}
export function csrf(browser: string, session: string, grant: string) {
  return digest("csrf", JSON.stringify([browser, session, grant]));
}
export function matches(a: string, b: string) {
  const l = Buffer.from(a),
    r = Buffer.from(b);
  return l.length === r.length && timingSafeEqual(l, r);
}
export function seal(owner: string, value: string, purpose = "totp") {
  const nonce = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key("enc"), nonce);
  cipher.setAAD(Buffer.from("vts:" + purpose + ":1:" + owner));
  const data = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return new Uint8Array(
    Buffer.concat([Buffer.from([1]), nonce, cipher.getAuthTag(), data]),
  );
}
export function open(owner: string, value: Uint8Array, purpose = "totp") {
  if (value[0] !== 1) throw Error("Unknown key version");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    key("enc"),
    value.subarray(1, 13),
  );
  decipher.setAAD(Buffer.from("vts:" + purpose + ":1:" + owner));
  decipher.setAuthTag(value.subarray(13, 29));
  return Buffer.concat([
    decipher.update(value.subarray(29)),
    decipher.final(),
  ]).toString("utf8");
}
const options = {
  type: argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 1,
} as const;
export const hashPassword = (value: string) => hash(value, options);
let placeholder: Promise<string> | undefined;
export async function correct(encoded: string | undefined, pw: string) {
  const fallback = encoded ?? (await (placeholder ??= hashPassword(token())));
  return (await verify(fallback, pw)) && Boolean(encoded);
}
export function factor(handle: string, value?: string) {
  return new TOTP({
    issuer: original.brand,
    label: handle,
    secret: value ? Secret.fromBase32(value) : new Secret({ size: 20 }),
    digits: 6,
    period: 30,
    algorithm: "SHA1",
  });
}
export function verifiedStep(value: string, code: string, time = Date.now()) {
  const drift = factor("vts", value).validate({
    token: code,
    timestamp: time,
    window: 1,
  });
  return drift === null ? null : Math.floor(time / 30000) + drift;
}
export function recoveryCodes() {
  return Array.from({ length: 8 }, () =>
    randomBytes(12).toString("hex").match(/.{6}/g)!.join("-").toUpperCase(),
  );
}
export const recoveryDigest = (id: string, code: string) =>
  digest("recovery", id + ":" + code.toUpperCase());
