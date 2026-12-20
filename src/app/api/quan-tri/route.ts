import { NextRequest, NextResponse } from "next/server";
import { origin } from "@/auth/db";
import { commands, life, challenge, type ErrorName } from "@/auth/policy";
import { matches, token } from "@/auth/crypto";
import { limiter, concurrent } from "@/auth/limits";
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
const authBudget = limiter(256);
const revokeBudget = limiter(128);
const work = concurrent(4, 2);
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
  const action = input.data.action;
  // Keep revocation and sign-out available even under sign-in pressure.
  const proof = action !== "logout" && action !== "revoke";
  if (
    proof &&
    (!authBudget("all", 120) ||
      !authBudget(browser, 30) ||
      (action === "begin" && !authBudget("begin:" + browser, 12)))
  )
    return error("limited", 429);
  if (
    action === "revoke" &&
    (!revokeBudget("all", 120) || !revokeBudget(browser, 20))
  )
    return error("limited", 429);
  const release = proof ? work(browser) : undefined;
  if (release === null) return error("limited", 429);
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
  } finally {
    release?.();
  }
}
