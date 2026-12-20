import { limiter } from "../auth/limits";
import { NextRequest } from "next/server";
import { valid, read } from "../auth/http";
import { origin } from "../auth/db";
import { EventEmitter } from "node:events";
const globals = globalThis as typeof globalThis & { chatEvents?: EventEmitter };
export const events = (globals.chatEvents ??=
  new EventEmitter().setMaxListeners(0));
export const headers = {
  "Cache-Control": "no-store, private",
  "X-Content-Type-Options": "nosniff",
};
export function localChat(req: NextRequest) {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.VTS_ENV === "local" &&
    valid(req) &&
    (!req.headers.has("origin") || req.headers.get("origin") === origin()) &&
    req.headers.get("sec-fetch-site") !== "cross-site" &&
    !!read(req, "browser")
  );
}
export const spend = limiter(4096);
