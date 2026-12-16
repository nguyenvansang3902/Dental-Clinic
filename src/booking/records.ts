import { randomUUID, randomBytes } from "node:crypto";
import type { Tx } from "../auth/db";
import { digest, open, seal } from "../auth/crypto";
import { planner, type Config } from "./calendar";
import {
  canonical,
  day,
  warning,
  reject,
  type Cmd,
  type Receipt,
  hour,
} from "./rules";
import type { Appointment } from "../generated/prisma/client";

export type Create = Extract<Cmd, { action: "create" | "add" }>;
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
  tx.auditLog.create({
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
export async function issue(tx: Tx, a: Appointment) {
  const id = randomUUID(),
    key = secretFor(id);
  await tx.appointmentLink.updateMany({
    where: { appointment_id: a.id, revoked_utc: null },
    data: { revoked_utc: new Date() },
  });
  await tx.appointmentLink.create({
    data: {
      id,
      token_hash: hashLink(key),
      appointment_id: a.id,
      expires_utc: new Date(Math.max(+a.start_utc, Date.now()) + 7 * day),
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
  const plan = await planner(tx, c, now, {
    ...input,
    consultation: input.action === "create",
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
      code: "VTS-" + randomBytes(5).toString("hex").toUpperCase(),
      ...slot.times,
      service_id: input.service,
      contact_id: contact.id,
      warn_at_utc: new Date(warning(now, c.open, c.blocks, c.p.warnHours)),
      source: input.action === "create" ? "WEB" : input.source,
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
