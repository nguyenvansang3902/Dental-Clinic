import "dotenv/config";
import { randomBytes } from "node:crypto";
import { expect, type APIRequestContext } from "@playwright/test";
import { hash } from "argon2";
import { TOTP } from "otpauth";
import { db, testing } from "../../src/auth/db";
process.env.VTS_TEST = "1";
if (!testing()) throw Error("Chỉ dùng kho kiểm thử.");
export const qa = db();
export const random = () => randomBytes(20).toString("base64url");
export function code(secret: string, step = 0) {
  return new TOTP({ secret }).generate({
    timestamp: Date.now() + 30000 * step,
  });
}
export async function send(
  req: APIRequestContext,
  data: Record<string, unknown>,
  origin = "http://127.0.0.1:3107",
) {
  const { csrf } = await (await req.get("/api/quan-tri")).json();
  return req.post("/api/quan-tri", {
    data,
    headers: { origin, "X-VTS-CSRF": csrf },
  });
}
export async function pending(role: "OWNER" | "ASSOCIATE") {
  const handle = "qa-" + randomBytes(5).toString("hex");
  const temporary = random();
  const { id } = await qa.user.create({
    data: {
      handle,
      role,
      active: true,
      password_hash: await hash(temporary),
      invite_until: new Date(Date.now() + 600000),
    },
  });
  return { id, handle, temporary };
}
export async function loginSample(
  req: APIRequestContext,
  role: "OWNER" | "ASSOCIATE" = "ASSOCIATE",
) {
  const fixture = await pending(role);
  const { handle, temporary } = fixture;
  const start = await send(req, {
    action: "begin",
    handle,
    password: temporary,
  });
  expect(start.status()).toBe(200);
  const { setup } = await start.json();
  const password = random();
  const result = await send(req, {
    action: "verify",
    newPassword: password,
    code: code(setup),
  });
  expect(result.status()).toBe(200);
  const { codes } = await result.json();
  return {
    ...fixture,
    password,
    setup: setup as string,
    codes: codes as string[],
  };
}
