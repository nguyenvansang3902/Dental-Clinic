import { NextRequest, NextResponse, after } from "next/server";
import { origin } from "@/auth/db";
import { body, bound, read, write } from "@/auth/http";
import { matches, token } from "@/auth/crypto";
import { staffForChat } from "@/auth/service";
import { Problem } from "@/booking/rules";
import { flush } from "@/booking/delivery";
import { chatCommand } from "@/chat/contracts";
import { localChat, headers, spend, events } from "@/chat/http";
import { chat } from "@/chat/service";
const fail = (error: string, status = 403) =>
  NextResponse.json({ error }, { status, headers });
export async function POST(req: NextRequest) {
  if (!localChat(req)) return fail("denied", 404);
  const browser = read(req, "browser");
  if (
    req.headers.get("origin") !== origin() ||
    !matches(req.headers.get("x-vts-csrf") ?? "", bound(req, browser))
  )
    return fail("denied");
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return fail("bad", 415);
  if (!spend("all", 900) || !spend(browser, 180)) return fail("busy", 429);
  const upload = req.headers.get("x-photo") === "1";
  if (upload && (!spend("images", 40) || !spend(browser + "photo", 10)))
    return fail("busy", 429);
  const parsed = chatCommand.safeParse(
    await body(req, upload ? 7100000 : 16384).catch(() => null),
  );
  if (!parsed.success) return fail(upload ? "image" : "bad", 400);
  const x = parsed.data;
  if (upload !== (x.action === "send" && !!x.photo)) return fail("image", 400);
  if (
    x.action === "send" &&
    (!spend(browser + "send", 24) || !spend("sends", 150))
  )
    return fail("busy", 429);
  try {
    const guest = ["hello", "send", "photo", "history"].includes(x.action);
    const actor = guest
      ? undefined
      : await staffForChat(read(req, "session"), x.action !== "thread");
    if (actor === null) return fail("denied");
    const raw = read(req, "chat");
    const result = await chat(x, raw, actor);
    if (Buffer.isBuffer(result))
      return new Response(new Uint8Array(result), {
        headers: { ...headers, "Content-Type": "image/webp" },
      });
    const res = NextResponse.json(result, { headers });
    if (x.action === "hello" && !raw) write(res, "chat", token(), 7 * 86400);
    if (!["hello", "thread", "history"].includes(x.action))
      events.emit("change");
    if (x.action === "send") after(flush);
    return res;
  } catch (e) {
    if (e instanceof Problem)
      return fail(e.message, e.message === "denied" ? 403 : 409);
    return fail("unavailable", 503);
  }
}
