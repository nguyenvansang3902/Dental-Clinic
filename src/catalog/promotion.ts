import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { Problem, reject } from "../booking/rules";
import type { Promotion } from "./contracts";

const folder = join(
  process.cwd(),
  "private",
  process.env.VTS_TEST === "1" ? "checks" : "local",
  "promotions",
);
export function promotionPath(id: string) {
  if (!/^[a-f0-9-]{36}$/.test(id)) reject("invalid");
  return join(folder, id);
}
export async function storePromotion(id: string, bytes: Buffer | File) {
  await mkdir(folder, { recursive: true });
  await writeFile(
    promotionPath(id),
    Buffer.isBuffer(bytes) ? bytes : bytes.stream(),
    { flag: "wx" },
  );
}

export async function preparePromotion(
  file: File,
): Promise<
  Pick<Promotion, "mime" | "width" | "height"> & { bytes: Buffer | File }
> {
  try {
    if (file.type.startsWith("image/")) {
      const photo = sharp(Buffer.from(await file.arrayBuffer()), {
        limitInputPixels: 32_000_000,
        failOn: "warning",
      });
      const info = await photo.metadata();
      if ("image/" + info.format !== file.type || (info.pages ?? 1) !== 1)
        reject("badMedia");
      const result = await photo
        .autoOrient()
        .resize({
          width: 1440,
          height: 2560,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 90 })
        .toBuffer({ resolveWithObject: true });
      if (result.info.width >= result.info.height) reject("portraitOnly");
      return {
        mime: "image/webp",
        bytes: result.data,
        width: result.info.width,
        height: result.info.height,
      };
    }
    const { Input, BlobSource, MP4, WEBM, EncodedPacketSink } =
      await import("mediabunny");
    const mime = file.type === "video/mp4" ? "video/mp4" : "video/webm";
    const input = new Input({
      source: new BlobSource(file),
      formats: [mime === "video/mp4" ? MP4 : WEBM],
    });
    try {
      const video = await input.getPrimaryVideoTrack();
      if (
        !video ||
        !(await video.getCodec()) ||
        !(await new EncodedPacketSink(video).getFirstPacket())?.data.length
      )
        reject("badMedia");
      const w = await video.getDisplayWidth(),
        h = await video.getDisplayHeight();
      if (!(w > 0 && h > 0 && w <= 4096 && h <= 4096)) reject("badMedia");
      if (w >= h) reject("portraitOnly");
      return { mime, bytes: file, width: w, height: h };
    } finally {
      input.dispose();
    }
  } catch (e) {
    if (e instanceof Problem) throw e;
    reject("badMedia");
  }
}
