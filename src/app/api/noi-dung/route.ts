import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { valid, read, body, bound } from "@/auth/http";
import { origin } from "@/auth/db";
import { matches } from "@/auth/crypto";
import { staffForContent } from "@/auth/service";
import { Problem } from "@/booking/rules";
import { command } from "@/catalog/contracts";
import { manage } from "@/catalog/manage";
import { local } from "@/catalog/data";
import { Prisma } from "@/generated/prisma/client";
const respond = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(req: NextRequest) {
  const browser = read(req, "browser");
  if (
    !local() ||
    !valid(req) ||
    !browser ||
    req.headers.get("origin") !== origin() ||
    !matches(req.headers.get("x-vts-csrf") ?? "", bound(req, browser))
  )
    return respond({ error: "denied" }, 403);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return respond({ error: "invalid" }, 415);
  try {
    const parsed = command.safeParse(await body(req, 65536).catch(() => null));
    if (!parsed.success) return respond({ error: "invalid" }, 400);
    const actor = await staffForContent(read(req, "session"));
    if (!actor) return respond({ error: "denied" }, 403);
    const result = await manage(parsed.data, actor);
    if (parsed.data.action !== "read") revalidatePath("/[locale]", "layout");
    return respond(result);
  } catch (e) {
    if (e instanceof Problem)
      return respond({ error: e.message }, e.message === "denied" ? 403 : 409);
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return respond({ error: "exists" }, 409);
    return respond({ error: "unavailable" }, 503);
  }
}
