// Standalone process. Receives only the recovered keyset and fixture from the isolated server.
import { readFileSync } from "node:fs";
import { digest, open as unseal } from "../src/auth/crypto";
try {
  const { data, mac, contact, message, photo } = JSON.parse(
    readFileSync(0, "utf8"),
  );
  process.env.VTS_ENV = "local";
  process.env.VTS_TEST = "1";
  process.env.CHECK_ENC_V1 = data;
  process.env.CHECK_MAC_V1 = mac;
  const [id, hex, hash] = contact.split("\t");
  const mobile = JSON.parse(unseal(id, Buffer.from(hex, "hex"), "booking"));
  if (digest("mobile", mobile) !== hash) throw Error();
  for (const [line, purpose] of [
    [message, "chat"],
    [photo, "photo"],
  ]) {
    const [key, bytes] = line.split("\t");
    if (!unseal(key, Buffer.from(bytes, "hex"), purpose)) throw Error();
  }
} catch {
  process.exitCode = 1;
}
