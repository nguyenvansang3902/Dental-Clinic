import { randomUUID, randomBytes } from "node:crypto";
import type { Tx } from "../auth/db";
import { digest, open, seal } from "../auth/crypto";
import { planner, type Config } from "./calendar";
import {
  canonical,
  day,
  warning,
  reject,
  type AppointmentSummary,
  type Cmd,
  type Receipt,
  hour,
} from "./rules";
import type { Appointment } from "../generated/prisma/client";

export type Create = Extract<Cmd, { action: "create" | "add" | "fromChat" }>;
export type Actor = { id: string; role: "OWNER" | "ASSOCIATE" };
export const protect = (id: string, x: unknown) =>
  seal(id, JSON.stringify(x), "booking");
export const reveal = <T>(id: string, x: Uint8Array) =>
  JSON.parse(open(id, x, "booking")) as T;
export const secretFor = (id: string) => digest("appointment-capability", id);
export const hashLink = (key: string) => digest("appointment-link", key);
export const linkFor = (locale: string, key: string) =>
  "/" + locale + "/lich-hen#" + key;
export const audit = (tx: Tx, action: string, actor?: Actor, id?: string) =>
  tx.auditLog.createMany({
    data: {
      actor_id: actor?.id,
      action,
      resource_type: "calendar",
      resource_id: id,
    },
  });
export const event = (
  tx: Tx,
  id: string,
  type: string,
  actor?: Actor,
  info?: object,
) =>
  tx.appointmentEvent.create({
    data: {
      appointment_id: id,
      event_type: type,
      actor_id: actor?.id,
      change_enc: info ? protect(id, info) : undefined,
    },
  });
export function person(row: Appointment) {
  return reveal<Omit<Create["person"], "note">>(
    row.id,
    row.patient_guardian_enc!,
  );
}
// Nine independent base-32 characters, without 0/O or 1/I. Calendar writes
// already hold the settings row lock. The DB unique index is the final guard.
async function freshCode(tx: Tx) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let i = 0; i < 4; i++) {
    const group = () =>
      Array.from(randomBytes(3), (byte) => alphabet[byte & 31]).join("");
    const code = [group(), group(), group()].join("-");
    if (
      !(await tx.appointment.findUnique({
        where: { code },
        select: { id: true },
      }))
    )
      return code;
  }
  reject("unavailable");
}

// The completion event is immutable. Reminders, edits and replacement links
// cannot restart the 14 days. A missing event must not grant access.
async function completionLimit(tx: Tx, id: string, now: number) {
  const event = await tx.appointmentEvent.findFirst({
    where: { appointment_id: id, event_type: "COMPLETED" },
    orderBy: { created_utc: "asc" },
    select: { created_utc: true },
  });
  if (!event) reject("invalid");
  const until = +event.created_utc + 14 * day;
  if (now >= until) reject("invalid");
  return until;
}
export async function lookup(
  tx: Tx,
  code: string,
  now: number,
): Promise<AppointmentSummary> {
  const a = await tx.appointment.findUnique({
    where: { code },
    select: {
      id: true,
      code: true,
      status: true,
      start_utc: true,
      lead_staff: { select: { display_name: true } },
    },
  });
  if (!a) reject("invalid");
  const expiresAt =
    a.status === "COMPLETED"
      ? await completionLimit(tx, a.id, now)
      : +a.start_utc + 7 * day;
  if (now >= expiresAt) reject("invalid");
  await audit(tx, "CALENDAR_LOOKUP", undefined, a.id);
  return {
    code: a.code,
    status: a.status,
    start: +a.start_utc,
    doctor: a.lead_staff.display_name,
    expiresAt,
  };
}
export async function issue(tx: Tx, a: Appointment) {
  const id = randomUUID(),
    key = secretFor(id);
  const now = Date.now();
  const expires = Math.max(+a.start_utc, now) + 7 * day;
  const until =
    a.status === "COMPLETED"
      ? Math.min(expires, await completionLimit(tx, a.id, now))
      : expires;
  await tx.appointmentLink.updateMany({
    where: { appointment_id: a.id, revoked_utc: null },
    data: { revoked_utc: new Date() },
  });
  await tx.appointmentLink.create({
    data: {
      id,
      token_hash: hashLink(key),
      appointment_id: a.id,
      expires_utc: new Date(until),
    },
  });
  return key;
}
export async function activeKey(tx: Tx, id: string, now: number) {
  const row = await tx.appointmentLink.findFirst({
    where: {
      appointment_id: id,
      revoked_utc: null,
      expires_utc: { gt: new Date(now) },
    },
  });
  return row ? secretFor(row.id) : null;
}
export async function byKey(tx: Tx, token: string, now: number) {
  const row = await tx.appointmentLink.findFirst({
    where: {
      token_hash: hashLink(token),
      revoked_utc: null,
      expires_utc: { gt: new Date(now) },
    },
    include: { appointment: true },
  });
  if (!row) reject("invalid");
  if (row.appointment.status === "COMPLETED")
    await completionLimit(tx, row.appointment.id, now);
  return row.appointment;
}
const bookingPolicy = "GD4-local-2";

// Older bookings may still have a subscription. Only allow revoking it.
export async function withdrawConsent(
  tx: Tx,
  a: Appointment,
  purpose: "MARKETING" | "REMINDER",
) {
  const latest = await tx.consent.findFirst({
    where: { appointment_id: a.id, purpose },
    orderBy: [{ recorded_utc: "desc" }, { decision: "asc" }],
    select: { decision: true },
  });
  if (!latest?.decision) reject("stale");
  await tx.consent.create({
    data: {
      purpose,
      decision: false,
      policy_version: bookingPolicy,
      appointment_id: a.id,
      contact_id: a.contact_id,
    },
  });
}
export async function receipt(
  tx: Tx,
  a: Appointment,
  now: number,
): Promise<Receipt> {
  const selected = await tx.appointment.findUniqueOrThrow({
    where: { id: a.id },
    select: {
      service: { select: { name_vi: true, visible: true } },
      lead_staff: { select: { display_name: true } },
      consents: { orderBy: [{ recorded_utc: "desc" }, { decision: "asc" }] },
      appointment_events: {
        where: { event_type: { in: ["REJECTED", "CANCELLED_BY_CLINIC"] } },
        take: 1,
      },
    },
  });
  const get = (p: string) =>
    selected.consents.find((x) => x.purpose === p)?.decision ?? false;
  const extra = selected.appointment_events[0]?.change_enc;
  return {
    code: a.code,
    status: a.status,
    calendarUid: digest("calendar-export", a.id).slice(0, 32),
    completedUntil:
      a.status === "COMPLETED"
        ? await completionLimit(tx, a.id, now)
        : undefined,
    revision: a.revision,
    service: selected.service.visible ? selected.service.name_vi : "",
    doctor: selected.lead_staff.display_name,
    start: +a.start_utc,
    end: +a.end_utc,
    reminder: get("REMINDER"),
    marketing: get("MARKETING"),
    canCancel: +a.start_utc - now >= 3 * hour,
    ...(extra
      ? reveal<{ reason: string; alternative?: number }>(a.id, extra)
      : {}),
  };
}
export const queue = (tx: Tx, a: Appointment, kind: string) =>
  tx.delivery.create({ data: { appointment_id: a.id, kind } });
export async function create(
  tx: Tx,
  c: Config,
  now: number,
  input: Create,
  actor?: Actor,
) {
  const { person: record, key, consent, locale, start } = input;
  if (consent?.processing !== true) reject("invalid");
  const scope = actor?.id ?? "patient",
    key_hash = digest("request", key),
    body_hmac = digest("contents", JSON.stringify(input));
  const known = await tx.bookingRequest.findUnique({
    where: { scope_key_hash: { scope, key_hash } },
    include: { appointment: true },
  });
  if (known) {
    if (known.body_hmac !== body_hmac || !known.appointment) reject("changed");
    const link = await tx.appointmentLink.findFirst({
      where: { appointment_id: known.appointment.id },
      orderBy: { expires_utc: "desc" },
    });
    if (
      !link ||
      link.revoked_utc ||
      +link.expires_utc <= now ||
      now - +known.created_utc > hour ||
      (await tx.appointmentLink.count({
        where: { appointment_id: known.appointment.id },
      })) !== 1
    )
      reject("invalid");
    return {
      token: secretFor(link.id),
      receipt: await receipt(tx, known.appointment, now),
    };
  }
  if (input.action === "fromChat") {
    if (!actor) reject();
    // Serialize with chat close/reopen without granting the calendar writer UPDATE on conversations.
    await tx.$queryRaw`SELECT id FROM settings WHERE name='chat' FOR UPDATE`;
    const conversation = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM conversations WHERE id=${input.conversation} AND closed_utc IS NULL`;
    if (conversation.length !== 1) reject("stale");
  }
  const plan = await planner(tx, c, now, {
    ...input,
    consultation: input.action !== "add",
  });
  const slot = plan.fit(start);
  if (!slot) reject("gone");
  const phone = canonical(record.mobile),
    phone_hmac = digest("mobile", phone);
  let contact = await tx.contact.findUnique({
    where: { phone_hmac },
    select: { id: true },
  });
  if (
    contact &&
    (await tx.appointment.count({
      where: { status: "PENDING", contact_id: contact.id },
    })) >= 2
  )
    reject("limit");
  if (!contact) {
    const id = randomUUID();
    contact = await tx.contact.create({
      data: {
        id,
        phone_hmac,
        name_enc: protect(id, record.name),
        phone_enc: protect(id, phone),
        email_enc: record.email ? protect(id, record.email) : null,
        preferred_locale: locale,
      },
    });
  }
  const { note, ...who } = record;
  const id = randomUUID();
  const a = await tx.appointment.create({
    data: {
      id,
      code: await freshCode(tx),
      ...slot.times,
      service_id: input.service,
      contact_id: contact.id,
      warn_at_utc: new Date(warning(now, c.open, c.blocks, c.p.warnHours)),
      source:
        input.action === "create"
          ? "WEB"
          : input.action === "fromChat"
            ? "CHAT"
            : input.source,
      conversation_id:
        input.action === "fromChat" ? input.conversation : undefined,
      locale,
      snapshot: {
        name: plan.service.name_vi,
        duration: plan.service.chair_minutes,
        cleanup: plan.service.cleanup_minutes,
      },
      patient_guardian_enc: protect(id, {
        ...who,
        mobile: phone,
        guardian: who.child ? who.guardian : "",
        relation: who.child ? who.relation : "",
      }),
      symptoms_enc: note ? protect(id, note) : null,
    },
  });
  await tx.appointmentSlot.createMany({
    data: slot.slots.map((x) => ({ ...x, appointment_id: id })),
  });
  await tx.bookingRequest.create({
    data: { scope, key_hash, body_hmac, appointment_id: id },
  });
  await tx.consent.create({
    data: {
      appointment_id: a.id,
      contact_id: a.contact_id,
      purpose: "PROCESS",
      decision: consent.processing,
      policy_version: bookingPolicy,
    },
  });
  await event(tx, id, "PENDING", actor);
  await audit(tx, "CALENDAR_WRITE", actor, id);
  const token = await issue(tx, a);
  await queue(tx, a, "TEAM");
  if (record.email) await queue(tx, a, "PATIENT");
  return { receipt: await receipt(tx, a, now), token };
}
