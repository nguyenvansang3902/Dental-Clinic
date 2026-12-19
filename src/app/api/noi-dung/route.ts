import { operation, review } from "@/i18n/review";
import { authorizeExport } from "@/auth/service";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { valid, read, body, bound } from "@/auth/http";
import { origin } from "@/auth/db";
import { matches } from "@/auth/crypto";
import { staffForContent } from "@/auth/service";
import { Problem } from "@/booking/rules";
import { command, maxPromotionBytes } from "@/catalog/contracts";
import { manage } from "@/catalog/manage";
import { local } from "@/catalog/data";
import { Prisma } from "@/generated/prisma/client";
const respond = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
async function upload(req: NextRequest) {
  const limit = maxPromotionBytes + 16384;
  if (!req.body || Number(req.headers.get("content-length")) > limit)
    return null;
  let size = 0;
  const capped = req.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        size += chunk.byteLength;
        if (size > limit) throw Error("invalid");
        controller.enqueue(chunk);
      },
    }),
  );
  const form = await new Response(capped, {
    headers: { "content-type": req.headers.get("content-type")! },
  }).formData();
  const revision = form.get("revision");
  if (typeof revision !== "string" || !/^\d+$/.test(revision)) return null;
  return {
    action: "promotion",
    revision: Number(revision),
    description: form.get("description"),
    file: form.get("file"),
  };
}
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
  const type = req.headers.get("content-type")?.split(";")[0];
  const media = type === "multipart/form-data";
  if (!media && type !== "application/json")
    return respond({ error: "invalid" }, 415);
  try {
    const actor = await staffForContent(read(req, "session"));
    if (!actor || (media && actor.role !== "OWNER"))
      return respond({ error: "denied" }, 403);
    const input = await (media ? upload(req) : body(req, 65536)).catch(
      () => null,
    );
    const request = operation.safeParse(input);
    if (request.success) {
      const job = request.data;
      if (actor.role !== "OWNER") return respond({ error: "denied" }, 403);
      if (
        job.action === "export" &&
        !(await authorizeExport(read(req, "session"), job.password, job.code))
      )
        return respond({ error: "proof" }, 403);
      const result = await review(job, actor);
      if (job.action === "review" || job.action === "save")
        revalidatePath("/[locale]", "layout");
      return respond(result);
    }
    const parsed = command.safeParse(input);
    if (!parsed.success)
      return respond({ error: media ? "badMedia" : "invalid" }, 400);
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
