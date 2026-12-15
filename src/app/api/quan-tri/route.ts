import { NextRequest, NextResponse } from "next/server";
import { authEnabled, origin } from "@/auth/db";
import { commands, life, challenge, type ErrorName } from "@/auth/policy";
import { csrf, matches, token } from "@/auth/crypto";
import { execute } from "@/auth/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const cache = {
  "Cache-Control": "no-store, private",
  "X-Content-Type-Options": "nosniff",
};
const error = (error: ErrorName, status: number) =>
  NextResponse.json({ error }, { status, headers: cache });
function read(req: NextRequest, key: string) {
  const val = req.cookies.get("__Host-vts-" + key)?.value;
  return val && /^[a-zA-Z0-9_-]{43}$/.test(val) ? val : "";
}
function write(res: NextResponse, key: string, value: string, maxAge: number) {
  res.cookies.set("__Host-vts-" + key, value, {
    secure: true,
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge,
  });
}
function valid(req: NextRequest) {
  return (
    authEnabled() &&
    req.headers.get("host") === new URL(origin()).host &&
    !req.nextUrl.search
  );
}
function bound(req: NextRequest, browser: string) {
  return csrf(browser, read(req, "session"), read(req, "grant"));
}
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
async function body(req: Request) {
  if (!req.body || Number(req.headers.get("content-length")) > 8192) return;
  const reader = req.body.getReader(),
    decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0,
    text = "";
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    length += part.value.byteLength;
    if (length > 8192) {
      await reader.cancel();
      return;
    }
    text += decoder.decode(part.value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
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
