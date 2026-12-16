import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { chatDb, type Tx } from "../auth/db";
import { digest, seal, open } from "../auth/crypto";
import { day, hour, reject } from "../booking/rules";
import type { Actor } from "../booking/records";
import type { Locale } from "../i18n/locales";
import {
  checkCallback,
  topics,
  maxPhoto,
  type ChatCommand,
  type Payload,
  type Send,
  type Duty,
  type GuestView,
  type Inbox,
  type Page,
  type StaffView,
  type Tag,
} from "./contracts";

const audit = (tx: Tx, action: string, id: string, actor?: Actor) =>
  tx.auditLog.createMany({
    data: [
      { action, actor_id: actor?.id, resource_type: "chat", resource_id: id },
    ],
  });
const hash = (raw: string) => digest("chat-session", raw);
export async function guestId(tx: Tx, raw: string) {
  if (!raw) reject("expired");
  const row = await tx.session.findUnique({
    where: { token_hash: hash(raw) },
    select: {
      scope: true,
      conversation_id: true,
      expires_utc: true,
      revoked_utc: true,
    },
  });
  if (!row) return null;
  if (
    row.scope !== "CHAT" ||
    !row.conversation_id ||
    row.revoked_utc ||
    +row.expires_utc <= Date.now()
  )
    reject("expired");
  return row.conversation_id;
}
async function duty(tx: Tx) {
  const row = await tx.setting.findUniqueOrThrow({ where: { name: "chat" } });
  const value = row.value as unknown as Duty;
  if (value.until <= Date.now())
    return { ...value, mode: "away" as const, reply: "" };
  return value;
}
async function messages(
  tx: Tx,
  id: string,
  staff: boolean,
  before?: number,
): Promise<Page> {
  const rows = await tx.message.findMany({
    where: {
      conversation_id: id,
      ...(!staff ? { audience: "PATIENT" } : {}),
      ...(before ? { created_utc: { lt: new Date(before) } } : {}),
    },
    orderBy: { created_utc: "desc" },
    take: 41,
    select: {
      id: true,
      created_utc: true,
      audience: true,
      sender_id: true,
      body_enc: true,
      attachments: { select: { id: true } },
    },
  });
  return {
    more: rows.length > 40,
    lines: rows
      .slice(0, 40)
      .reverse()
      .map((m) => {
        const { text, link, call } = JSON.parse(
          open(m.id, m.body_enc, "chat"),
        ) as Payload;
        return {
          id: m.id,
          at: +m.created_utc,
          sender:
            m.audience === "INTERNAL"
              ? "note"
              : m.sender_id
                ? "clinic"
                : "guest",
          text,
          link,
          call,
          image: m.attachments[0]?.id,
        };
      }),
  };
}
export async function guestSnapshot(
  raw: string,
  locale: Locale,
): Promise<GuestView> {
  const db = chatDb();
  const id = await guestId(db, raw);
  const { mode, reply, answers } = await duty(db);
  const info = {
    mode,
    reply,
    answers: Object.fromEntries(
      topics.flatMap((k) => {
        const response = answers[k]?.[locale] || answers[k]?.vi;
        return response ? [[k, response]] : [];
      }),
    ),
  };
  if (!id)
    return { ...info, closed: false, started: false, lines: [], more: false };
  const row = await db.conversation.findUniqueOrThrow({
    where: { id },
    select: { closed_utc: true },
  });
  const a = await db.appointment.findFirst({
    where: { conversation_id: id },
    orderBy: { created_utc: "desc" },
    select: { id: true, code: true, start_utc: true, status: true },
  });
  let appointment: GuestView["appointment"];
  if (a) {
    const event =
      a.status === "COMPLETED"
        ? await db.appointmentEvent.findFirst({
            where: { appointment_id: a.id, event_type: "COMPLETED" },
            orderBy: { created_utc: "asc" },
            select: { created_utc: true },
          })
        : null;
    const until =
      a.status === "COMPLETED"
        ? event
          ? +event.created_utc + 14 * day
          : 0
        : +a.start_utc + 7 * day;
    if (Date.now() < until)
      appointment = { code: a.code, start: +a.start_utc, status: a.status };
  }
  return {
    ...info,
    started: true,
    closed: !!row.closed_utc,
    appointment,
    ...(await messages(db, id, false)),
  };
}
export async function inbox(): Promise<Inbox> {
  const db = chatDb();
  const rows = await db.conversation.findMany({
    select: {
      id: true,
      locale: true,
      closed_utc: true,
      label: true,
      last_guest_utc: true,
      last_reply_utc: true,
      last_read_utc: true,
      updated_utc: true,
      callback_due_utc: true,
      first_reply_utc: true,
      created_utc: true,
    },
    orderBy: { updated_utc: "desc" },
  });
  return {
    duty: await duty(db),
    rows: rows.map((r) => ({
      id: r.id,
      locale: r.locale,
      tag: (r.label ?? "") as Tag,
      closed: !!r.closed_utc,
      read: Number(r.last_read_utc),
      guest: Number(r.last_guest_utc),
      reply: Number(r.last_reply_utc),
      due: Number(r.callback_due_utc),
      updated: +r.updated_utc,
      first: Number(r.first_reply_utc),
      created: +r.created_utc,
    })),
  };
}
async function cleanPhoto(photo: NonNullable<Send["photo"]>) {
  const input = Buffer.from(photo.data, "base64");
  if (input.length > maxPhoto || input.toString("base64") !== photo.data)
    reject("image");
  try {
    const pipeline = sharp(input, {
      limitInputPixels: 24000000,
      failOn: "warning",
    });
    const meta = await pipeline.metadata();
    if (
      !["jpeg", "png", "webp"].includes(meta.format) ||
      photo.type !== "image/" + meta.format ||
      (meta.pages ?? 1) > 1
    )
      reject("image");
    return await pipeline
      .rotate()
      .resize(1800, 1800, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    reject("image");
  }
}
type Post = Extract<ChatCommand, { action: "send" | "reply" | "note" }>;
async function post(
  tx: Tx,
  raw: string,
  x: Post,
  image?: Buffer,
  actor?: Actor,
) {
  const guest = x.action === "send",
    internal = x.action === "note";
  if (guest === !!actor) reject();
  if (
    !x.text &&
    !image &&
    !(guest && x.call) &&
    !(x.action === "reply" && x.link)
  )
    reject("empty");
  let id = guest ? await guestId(tx, raw) : x.id;
  const now = Date.now();
  if (!id) {
    if (!guest) reject();
    const conv = await tx.conversation.create({
      data: { locale: x.locale, accepted_version: x.notice },
    });
    id = conv.id;
    await tx.$executeRaw`INSERT INTO sessions (id,scope,token_hash,conversation_id,last_utc,expires_utc) VALUES (${randomUUID()},'CHAT',${hash(raw)},${id},${new Date(now)},${new Date(now + 7 * day)})`;
    await audit(tx, "CHAT_FIRST_SEND", id);
  }
  const client_message_id = (actor?.id ?? "guest") + ":" + x.key;
  const known = await tx.message.findUnique({
    where: {
      conversation_id_client_message_id: {
        conversation_id: id,
        client_message_id,
      },
    },
    select: { id: true, body_enc: true },
  });
  const stamp = digest("chat-post", JSON.stringify(x));
  if (known) {
    if (JSON.parse(open(known.id, known.body_enc, "chat")).stamp !== stamp)
      reject("changed");
    return { id: known.id };
  }
  const conv = await tx.conversation.findUnique({ where: { id } });
  if (!conv || conv.closed_utc) reject("closed");
  const at = new Date(Math.max(now, +conv.updated_utc + 1));
  const call = guest ? x.call : undefined;
  if (call && !checkCallback(call.at, now)) reject("date");
  const messageId = randomUUID();
  const payload = {
    text: x.text,
    link: x.action === "reply" ? x.link : undefined,
    call,
    stamp,
  };
  await tx.message.create({
    data: {
      id: messageId,
      conversation_id: id,
      sender_id: actor?.id,
      client_message_id,
      audience: internal ? "INTERNAL" : "PATIENT",
      created_utc: at,
      body_enc: seal(messageId, JSON.stringify(payload), "chat"),
    },
  });
  if (image) {
    const attachmentId = randomUUID();
    await tx.attachment.create({
      data: {
        id: attachmentId,
        message_id: messageId,
        storage_key: randomUUID(),
        mime: "image/webp",
        size: image.length,
        data_enc: seal(attachmentId, image.toString("base64"), "photo"),
      },
    });
  }
  await tx.conversation.update({
    where: { id },
    data: {
      updated_utc: at,
      ...(guest
        ? { last_guest_utc: at, locale: x.locale }
        : internal
          ? { last_note_utc: at }
          : {
              last_reply_utc: at,
              first_reply_utc: conv.first_reply_utc ?? at,
              last_read_utc: at,
            }),
      ...(call
        ? {
            callback_enc: seal(id, JSON.stringify(call), "callback"),
            callback_due_utc: new Date(call.at),
          }
        : {}),
    },
  });
  if (guest)
    await tx.$executeRaw`INSERT INTO deliveries (id,kind,chat_message_id) VALUES (${randomUUID()},'CHAT',${messageId})`;
  await audit(tx, internal ? "CHAT_NOTE" : "CHAT_SEND", id, actor);
  return { id: messageId };
}
export async function chat(x: ChatCommand, raw: string, actor?: Actor) {
  const db = chatDb();
  if (x.action === "hello") return { ready: true };
  if (x.action === "photo" || x.action === "staffPhoto") {
    const staff = x.action === "staffPhoto";
    if (staff && !actor) reject();
    const id = staff ? undefined : await guestId(db, raw);
    if (!staff && !id) reject();
    const file = await db.attachment.findFirst({
      where: {
        id: x.id,
        message: {
          audience: "PATIENT",
          ...(!staff ? { conversation_id: id! } : {}),
        },
      },
      select: { data_enc: true },
    });
    if (!file?.data_enc) reject();
    await audit(db, "CHAT_PHOTO", x.id, actor);
    return Buffer.from(open(x.id, file.data_enc, "photo"), "base64");
  }
  if (x.action === "history") {
    const id = await guestId(db, raw);
    if (!id) reject();
    return messages(db, id, false, x.before);
  }
  if (x.action !== "send" && !actor) reject();
  if (x.action === "thread") {
    const row = await db.conversation.findUnique({
      where: { id: x.id },
      select: { callback_enc: true },
    });
    if (!row) reject();
    await audit(db, "CHAT_VIEW", x.id, actor);
    return {
      ...(await messages(db, x.id, true, x.before)),
      callback: row.callback_enc
        ? JSON.parse(open(x.id, row.callback_enc, "callback"))
        : undefined,
    } satisfies StaffView;
  }
  const image =
    x.action === "send" && x.photo ? await cleanPhoto(x.photo) : undefined;
  return db.$transaction(
    async (tx) => {
      // Serialize the two dentists' writes and first sends across tabs. Reads never take this lock.
      await tx.$queryRaw`SELECT id FROM settings WHERE name='chat' FOR UPDATE`;
      if (x.action === "reply" || x.action === "send" || x.action === "note")
        return post(tx, raw, x, image, actor);
      if (!actor) reject();
      if (x.action === "duty" || x.action === "review") {
        const current = await duty(tx);
        if (x.action === "duty") {
          current.mode = x.mode;
          current.reply = x.reply;
          current.until = Date.now() + (x.mode === "away" ? 24 : 1) * hour;
        } else {
          if (actor.role !== "OWNER") reject();
          const prev = current.answers[x.topic];
          if ((prev?.source ?? 0) !== x.source) reject("changed");
          if (x.locale === "vi")
            current.answers[x.topic] = { vi: x.text, source: x.source + 1 };
          else {
            if (!prev?.vi) reject("source");
            current.answers[x.topic] = { ...prev, [x.locale]: x.text };
          }
        }
        await tx.setting.update({
          where: { name: "chat" },
          data: { value: current, actor_id: actor.id },
        });
        await audit(
          tx,
          x.action === "duty" ? "CHAT_DUTY" : "CHAT_REVIEW",
          x.action === "review" ? x.topic + "-" + x.locale : "chat",
          actor,
        );
      } else {
        const row = await tx.conversation.findUnique({ where: { id: x.id } });
        if (!row) reject();
        const updated_utc = new Date(
          Math.max(Date.now(), +row.updated_utc + 1),
        );
        if (
          x.action === "read" &&
          (Number(row.last_guest_utc) !== x.through ||
            Number(row.last_read_utc) >= x.through)
        )
          return { ok: true };
        if (x.action === "called" && Number(row.callback_due_utc) !== x.at)
          reject("changed");
        await tx.conversation.update({
          where: { id: x.id },
          data: {
            updated_utc,
            ...(x.action === "read"
              ? { last_read_utc: new Date(x.through) }
              : x.action === "called"
                ? { callback_enc: null, callback_due_utc: null }
                : x.action === "close"
                  ? { closed_utc: x.closed ? updated_utc : null }
                  : { label: x.tag }),
          },
        });
        await audit(tx, "CHAT_" + x.action.toUpperCase(), x.id, actor);
      }
      return { ok: true };
    },
    { isolationLevel: "ReadCommitted", timeout: 12000 },
  );
}
