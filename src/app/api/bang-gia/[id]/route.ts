import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { local, visibility } from "@/catalog/data";
import { contentDb } from "@/auth/db";
import { promotionPath } from "@/catalog/promotion";

const missing = () =>
  new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!local()) return missing();
  const { id } = await params;
  const { promotion, hidden } = await visibility(contentDb());
  if (!promotion?.visible || hidden.includes("bang-gia") || promotion.id !== id)
    return missing();
  const file = promotionPath(id);
  const size = (await stat(file).catch(() => null))?.size;
  if (!size) return missing();
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "Content-Type": promotion.mime,
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
    "Cross-Origin-Resource-Policy": "same-origin",
  });
  let start = 0,
    end = size - 1;
  const range = req.headers.get("range");
  if (range) {
    const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (parts) {
      start = parts[1]
        ? Number(parts[1])
        : Math.max(0, size - Number(parts[2]));
      if (parts[1] && parts[2]) end = Math.min(end, Number(parts[2]));
    }
    if (!parts || start > end) {
      headers.set("Content-Range", "bytes */" + size);
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  }
  headers.set("Content-Length", String(end - start + 1));
  const stream =
    req.method === "HEAD"
      ? null
      : (Readable.toWeb(
          createReadStream(file, { start, end }),
        ) as ReadableStream<Uint8Array>);
  return new Response(stream, { status: range ? 206 : 200, headers });
}
