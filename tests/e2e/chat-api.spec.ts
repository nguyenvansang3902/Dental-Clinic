import { test, expect, type APIRequestContext } from "@playwright/test";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { loginSample, qa } from "./fixture";
import { chatDb } from "../../src/auth/db";
import { policyVersion } from "../../src/chat/contracts";
const baseURL = "http://127.0.0.1:3107";
async function post(ctx: APIRequestContext, data: unknown, photo = false) {
  const { csrf } = await (await ctx.get("/api/quan-tri")).json();
  return ctx.post("/api/chat", {
    data,
    headers: {
      origin: baseURL,
      "x-vts-csrf": csrf,
      "x-photo": photo ? "1" : "0",
    },
  });
}
test("Chat · quyền từng phiên, tin lặp, ghi chú nội bộ, ảnh riêng và thu hồi", async ({
  browser,
  request,
}) => {
  const other = await browser.newContext({ baseURL }),
    staff = await browser.newContext({ baseURL });
  try {
    const doc = await loginSample(staff.request);
    for (const ctx of [other.request, request])
      expect((await post(ctx, { action: "hello" })).ok()).toBeTruthy();
    expect(
      (await request.post("/api/chat", { data: { action: "hello" } })).status(),
    ).toBe(403);
    const photo = await sharp({
      create: { width: 22, height: 15, channels: 3, background: "white" },
    })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toBuffer();
    const x = {
      action: "send",
      locale: "vi",
      key: randomUUID(),
      text: "Kiểm tra gửi ảnh",
      notice: policyVersion,
      photo: { type: "image/jpeg", data: photo.toString("base64") },
    };
    expect((await post(request, x, false)).status()).toBe(400);
    for (const bad of [
      { ...x, notice: undefined },
      { ...x, id: randomUUID() },
      { ...x, photo: { ...x.photo, type: "image/png" } },
      {
        ...x,
        photo: {
          ...x.photo,
          data: Buffer.from("not an image").toString("base64"),
        },
      },
    ])
      expect((await post(request, bad, true)).ok()).toBe(false);
    const results = await Promise.all([
      post(request, x, true),
      post(request, x, true),
    ]);
    expect(results.map((r) => r.status())).toEqual([200, 200]);
    const { id } = await results[0].json();
    expect(await results[1].json()).toEqual({ id });
    expect((await post(request, { ...x, text: "khác" }, true)).status()).toBe(
      409,
    );
    const db = chatDb();
    const row = await db.message.findUniqueOrThrow({
      where: { id },
      include: { attachments: true },
    });
    expect(Buffer.from(row.body_enc).includes(x.text)).toBe(false);
    const file = row.attachments[0];
    expect(file.mime).toBe("image/webp");
    expect(Buffer.from(file.data_enc!).includes("RIFF")).toBe(false);
    const thread = { action: "thread", id: row.conversation_id };
    expect((await post(request, thread)).status()).toBe(403);
    expect(
      (
        await post(request, {
          action: "review",
          topic: "book",
          text: "X",
          source: 0,
          locale: "vi",
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await post(staff.request, {
          action: "review",
          topic: "book",
          text: "X",
          source: 0,
          locale: "vi",
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await post(staff.request, {
          action: "note",
          id: row.conversation_id,
          key: randomUUID(),
          text: "Riêng tư",
        })
      ).ok(),
    ).toBeTruthy();
    expect(
      JSON.stringify(await (await post(staff.request, thread)).json()),
    ).toContain("Riêng tư");
    const mine = await post(request, {
      action: "history",
      before: Date.now() + 10000,
    });
    expect(await mine.text()).not.toContain("Riêng tư");
    const open = { action: "photo", id: file.id };
    expect(
      (
        await post(other.request, { ...x, key: randomUUID(), photo: undefined })
      ).status(),
    ).toBe(200);
    expect((await post(other.request, open)).status()).toBe(403);
    expect(
      (await post(request, { ...open, action: "staffPhoto" })).status(),
    ).toBe(403);
    for (const [ctx, action] of [
      [request, "photo"],
      [staff.request, "staffPhoto"],
    ] as const) {
      const response = await post(ctx, { ...open, action });
      expect(response.status()).toBe(200);
      const meta = await sharp(await response.body()).metadata();
      expect(meta.format).toBe("webp");
      expect(meta.exif).toBeUndefined();
    }
    await qa.session.updateMany({
      where: { user_id: doc.id },
      data: { revoked_utc: new Date() },
    });
    expect((await post(staff.request, thread)).status()).toBe(403);
    await qa.session.updateMany({
      where: { conversation_id: row.conversation_id },
      data: { revoked_utc: new Date() },
    });
    expect((await post(request, open)).ok()).toBe(false);
    expect((await post(request, { ...x, key: randomUUID() })).ok()).toBe(false);
  } finally {
    await staff.close();
    await other.close();
  }
});
