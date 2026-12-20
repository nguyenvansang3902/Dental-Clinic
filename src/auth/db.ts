import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient, Prisma } from "../generated/prisma/client";
export type Tx = Prisma.TransactionClient;
const local = () =>
  process.env.VTS_ENV === "local" && process.env.NODE_ENV !== "production";
export const testing = () => local() && process.env.VTS_TEST === "1";
export function authEnabled() {
  if (local()) return true;
  return (
    process.env.VTS_ENV === "production" &&
    process.env.NODE_ENV === "production" &&
    Boolean(process.env.AUTH_DATABASE_URL) &&
    /^https:\/\/[a-z0-9.-]+$/.test(process.env.AUTH_ORIGIN ?? "")
  );
}
export function origin() {
  if (!authEnabled()) throw Error("Not configured");
  return local()
    ? "http://127.0.0.1:" + (testing() ? "3107" : "3105")
    : process.env.AUTH_ORIGIN!;
}
export function productionPool(
  role: "identity" | "booking" | "chat" | "content",
  env: Record<string, string | undefined> = process.env,
) {
  const urls = {
    identity: env.AUTH_DATABASE_URL,
    booking: env.BOOKING_DATABASE_URL,
    chat: env.CHAT_DATABASE_URL,
    content: env.CONTENT_DATABASE_URL,
  };
  const url = urls[role];
  if (!url) throw Error("Missing database role");
  const seen = new Set<string>();
  for (const value of Object.values(urls)) {
    if (!value) continue;
    let parsed: URL;
    try {
      parsed = new URL(value);
    } catch {
      throw Error("Invalid database configuration");
    }
    const user = decodeURIComponent(parsed.username).toLowerCase();
    if (
      parsed.protocol !== "mysql:" ||
      !user ||
      !parsed.password ||
      user === "root" ||
      seen.has(user)
    )
      throw Error("Separate database roles required");
    seen.add(user);
  }
  return url;
}
function create(booking = false, chat = false, content = false) {
  if (!authEnabled()) throw Error("Not configured");
  const qa = testing();
  const password = content
    ? qa
      ? process.env.CHECK_CONTENT_PASSWORD
      : process.env.CONTENT_PASSWORD
    : chat
      ? qa
        ? process.env.CHECK_CHAT_PASSWORD
        : process.env.CHAT_PASSWORD
      : booking
        ? qa
          ? process.env.CHECK_BOOKING_PASSWORD
          : process.env.BOOKING_PASSWORD
        : qa
          ? process.env.CHECK_PASSWORD
          : process.env.AUTH_PASSWORD;
  if (local() && !/^[a-f0-9]{64}$/.test(password ?? ""))
    throw Error("Missing local configuration");
  const options = local()
    ? {
        host: "127.0.0.1",
        port: 33169,
        user: content
          ? qa
            ? "vts_check_content"
            : "vts_content"
          : chat
            ? qa
              ? "vts_check_chat"
              : "vts_chat"
            : booking
              ? qa
                ? "vts_check_booking"
                : "vts_booking"
              : qa
                ? "vts_check_id"
                : "vts_identity",
        password,
        database: qa ? "vts_checks" : "vts_demo",
        cachingRsaPublicKey: "mysql-public.pem",
        timezone: "Z",
        connectionLimit: 6,
      }
    : productionPool(
        content ? "content" : chat ? "chat" : booking ? "booking" : "identity",
      );
  return new PrismaClient({ adapter: new PrismaMariaDb(options) });
}
const pool = globalThis as typeof globalThis & {
  vtsSchema?: string;
  vtsIdentity?: PrismaClient;
  vtsBooking?: PrismaClient;
  vtsContent?: PrismaClient;
  vtsChat?: PrismaClient;
};
// Next dev keeps globalThis across module reloads, even after prisma generate.
// Invalidate old clients only when the generated field list changes.
if (local()) {
  const fields = Object.keys(Prisma)
    .filter((key) => key.endsWith("ScalarFieldEnum"))
    .sort()
    .map((key) => [key, Prisma[key as keyof typeof Prisma]]);
  const schema = JSON.stringify(fields);
  if (pool.vtsSchema !== schema) {
    for (const key of [
      "vtsIdentity",
      "vtsBooking",
      "vtsChat",
      "vtsContent",
    ] as const) {
      const previous = pool[key];
      delete pool[key];
      void previous?.$disconnect().catch(() => {
        console.warn("Prisma client cleanup failed");
      });
    }
    pool.vtsSchema = schema;
  }
}
export function chatDb() {
  if (!local()) throw Error("Not configured");
  return (pool.vtsChat ??= create(false, true));
}
export function db() {
  return (pool.vtsIdentity ??= create());
}
export async function disconnect() {
  await Promise.all(
    [pool.vtsIdentity, pool.vtsBooking, pool.vtsChat, pool.vtsContent].map(
      (client) => client?.$disconnect(),
    ),
  );
}
export function atomic<T>(fn: (tx: Tx) => Promise<T>) {
  return db().$transaction(fn, {
    isolationLevel: "ReadCommitted",
    timeout: 12000,
  });
}
export function calendarDb() {
  if (!local() && !process.env.BOOKING_DATABASE_URL)
    throw Error("Not configured");
  return (pool.vtsBooking ??= create(true));
}

export function contentDb() {
  if (!local()) throw Error("Not configured");
  return (pool.vtsContent ??= create(false, false, true));
}
