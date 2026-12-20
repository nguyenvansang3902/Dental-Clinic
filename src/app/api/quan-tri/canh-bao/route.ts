import { NextRequest, NextResponse } from "next/server";
import { read, valid } from "@/auth/http";
import { securityNotices } from "@/auth/service";
import { limiter } from "@/auth/limits";

const spend = limiter(256);
const reply = (data: unknown, status: number) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function GET(req: NextRequest) {
  if (!valid(req)) return reply(null, 404);
  const session = read(req, "session");
  if (
    !session ||
    req.headers.get("x-vts-notices") !== "1" ||
    (req.headers.has("sec-fetch-site") &&
      req.headers.get("sec-fetch-site") !== "same-origin")
  )
    return reply(null, 403);
  if (!spend("all", 240) || !spend(session, 20)) return reply(null, 429);
  try {
    const result = await securityNotices(session);
    return reply(result, result ? 200 : 401);
  } catch {
    return reply(null, 503);
  }
}
