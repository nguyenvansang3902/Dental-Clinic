import { NextRequest, NextResponse } from "next/server";
import { origin } from "@/auth/db";
import { commands, life, challenge, type ErrorName } from "@/auth/policy";
import { matches, token } from "@/auth/crypto";
import { execute } from "@/auth/service";
import { read, write, valid, bound, body } from "@/auth/http";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const cache = {
  "Cache-Control": "no-store, private",
  "X-Content-Type-Options": "nosniff",
};
const error = (error: ErrorName, status: number) =>
  NextResponse.json({ error }, { status, headers: cache });
export async function GET(req: NextRequest) {
  if (!valid(req)) return error("denied", 404);
  if (req.headers.get("sec-fetch-site") === "cross-site")
    return error("denied", 403);
  const browser = read(req, "browser") || token();
  const res = NextResponse.json(
    { csrf: bound(req, browser) },
    { headers: cache },
  );
  write(res, "browser", browser, 86400);
  return res;
}
const windowMs = 60_000;
let windowStart = 0,
  attempts = 0;
function withinBudget() {
  if (Date.now() - windowStart >= windowMs) {
    windowStart = Date.now();
    attempts = 0;
  }
  return ++attempts <= 120;
}
export async function POST(req: NextRequest) {
  if (!valid(req)) return error("denied", 404);
  const browser = read(req, "browser");
  if (
    !browser ||
    req.headers.get("origin") !== origin() ||
    !matches(req.headers.get("x-vts-csrf") ?? "", bound(req, browser))
  )
    return error("denied", 403);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return error("badInput", 415);
  const input = commands.safeParse(await body(req).catch(() => null));
  if (!input.success) return error("badInput", 400);
  if (input.data.action !== "logout" && !withinBudget())
    return error("limited", 429);
  try {
    const out = await execute(
      input.data,
      read(req, "session"),
      read(req, "grant"),
      read(req, "device"),
    );
    if (out.error)
      return error(
        out.error,
        out.error === "denied"
          ? 403
          : out.error === "limited"
            ? 429
            : out.error === "invalid" || out.error === "expired"
              ? 401
              : 400,
      );
    const res = NextResponse.json(out.data ?? {}, { headers: cache });
    if (out.grant) write(res, "grant", out.grant, challenge / 1000);
    if (out.session) write(res, "session", out.session, life / 1000);
    if (out.device) write(res, "device", out.device, 90 * 86400);
    if (out.clear || out.session) write(res, "grant", "", 0);
    if (out.clear) write(res, "session", "", 0);
    return res;
  } catch {
    return error("unavailable", 503);
  }
}
