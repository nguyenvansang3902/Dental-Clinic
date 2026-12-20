import { NextRequest, NextResponse, after } from "next/server";
import { randomInt } from "node:crypto";
import { origin } from "@/auth/db";
import { digest, matches } from "@/auth/crypto";
import { body, bound, read, valid } from "@/auth/http";
import { staffForCalendar } from "@/auth/service";
import { booking } from "@/booking/service";
import { command, isGuest, ownerOnly, Problem } from "@/booking/rules";
import { flush } from "@/booking/delivery";
const reply = (obj: unknown, status = 200) =>
  NextResponse.json(obj, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
const error = (error: string, n: number) => reply({ error }, n);
type Budget = {
  limit: number;
  creates: number;
  lookups: number;
  privateReads: number;
  until: number;
  puzzle?: number;
};
const clients = new Map<string, Budget>();
function budget(browser: string) {
  const now = Date.now();
  for (const [k, v] of clients) if (v.until <= now) clients.delete(k);
  const bucket: Budget = clients.get(browser) ?? {
    limit: 0,
    creates: 0,
    lookups: 0,
    privateReads: 0,
    until: now + 60000,
  };
  clients.set(browser, bucket);
  return bucket;
}
export async function POST(req: NextRequest) {
  if (
    !valid(req) ||
    process.env.NODE_ENV !== "development" ||
    process.env.VTS_ENV !== "local"
  )
    return error("denied", 404);
  const browser = read(req, "browser");
  if (
    !browser ||
    req.headers.get("origin") !== origin() ||
    !matches(req.headers.get("x-vts-csrf") ?? "", bound(req, browser))
  )
    return error("denied", 403);
  if (++budget("global").limit > 900) return error("busy", 429);
  const rate = budget(digest("calendar-rate", browser));
  if (++rate.limit > 100) return error("busy", 429);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return error("bad", 415);
  const parsed = command.safeParse(await body(req).catch(() => null));
  if (!parsed.success) return error("bad", 400);
  const x = parsed.data;
  if (
    x.action === "lookup" &&
    (++rate.lookups > 10 || ++budget("global").lookups > 120)
  )
    return error("busy", 429);
  if (
    (x.action === "view" || x.action === "options") &&
    (++rate.privateReads > 30 || ++budget("global").privateReads > 240)
  )
    return error("busy", 429);
  if (x.action === "create" && ++rate.creates > 4) {
    if (rate.creates > 12) return error("busy", 429);
    if (!rate.puzzle || String(rate.puzzle) !== req.headers.get("x-answer")) {
      const a = randomInt(1, 10),
        b = randomInt(1, 10);
      rate.puzzle = a + b;
      return reply({ error: "puzzle", question: a + " + " + b }, 429);
    }
    rate.puzzle = undefined;
  }
  try {
    const actor = isGuest(x.action)
      ? undefined
      : await staffForCalendar(
          read(req, "session"),
          ownerOnly(x.action),
          x.action !== "desk",
        );
    if (actor === null) return error("denied", 403);
    const result = await booking(x, actor);
    if (
      ![
        "view",
        "lookup",
        "slots",
        "staffSlots",
        "choices",
        "options",
        "detail",
        "subscribe",
      ].includes(x.action)
    )
      after(flush);
    return reply(result);
  } catch (e) {
    if (e instanceof Problem)
      return error(
        e.message,
        e.message === "invalid" || e.message === "denied" ? 403 : 409,
      );
    return error("unavailable", 503);
  }
}
