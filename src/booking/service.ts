import { calendarDb, type Tx } from "../auth/db";
import { digest } from "../auth/crypto";
import { configuration, impacted, planner, type Config } from "./calendar";
import { configure, desk, detail, expire } from "./desk";
import {
  audit,
  byKey,
  create,
  event,
  issue,
  lookup,
  withdrawConsent,
  protect,
  queue,
  receipt,
  type Actor,
} from "./records";
import {
  canChange,
  dateKey,
  day,
  isGuest,
  midnight,
  mutable,
  ownerOnly,
  reject,
  type Cmd,
} from "./rules";
import { Prisma } from "../generated/prisma/client";

async function operate(
  tx: Tx,
  c: Config,
  x: Exclude<Cmd, { action: "lookup" }>,
  now: number,
  actor?: Actor,
) {
  const guest = isGuest(x.action);
  if (!guest && (!actor || (ownerOnly(x.action) && actor.role !== "OWNER")))
    reject();
  if (x.action === "slots" || x.action === "staffSlots")
    return (await planner(tx, c, now, { ...x, consultation: guest })).list();
  if (x.action === "create" || x.action === "add" || x.action === "fromChat")
    return create(tx, c, now, x, guest ? undefined : actor);
  if (x.action === "desk") return desk(tx, c, now, x.date, actor!);
  if (x.action === "subscribe") {
    const url = new URL(x.endpoint);
    if (
      !process.env.VTS_PUSH_PUBLIC ||
      ![
        "fcm.googleapis.com",
        "updates.push.services.mozilla.com",
        "web.push.apple.com",
      ].includes(url.hostname) ||
      url.username ||
      url.password ||
      url.port
    )
      reject();
    const id = digest("endpoint", x.endpoint),
      data = {
        owner: actor!.id,
        info_enc: protect(id, { endpoint: x.endpoint, keys: x.keys }),
      };
    await tx.pushDevice.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
    return { ok: true };
  }
  if (x.action === "lock" || x.action === "schedule")
    return configure(tx, c, actor!, x, now);
  let a =
    "token" in x
      ? await byKey(tx, x.token, now)
      : await tx.appointment.findUnique({ where: { id: x.id } });
  if (!a) reject("invalid");
  const { id, revision, status } = a,
    where = { id, revision };
  if ("revision" in x && x.revision !== revision) reject("stale");
  if (x.action === "view") {
    await audit(tx, "CALENDAR_VIEW", undefined, id);
    return receipt(tx, a, now);
  }
  if (x.action === "detail") return detail(tx, a, actor!, now);
  const selection = { service: a.service_id, doctor: a.lead_staff_id };
  if (x.action === "choices" || x.action === "options") {
    if (!mutable(status)) reject("stale");
    return (await planner(tx, c, now, selection, a)).list();
  }
  const next = { revision: { increment: 1 } };
  let notify = false;
  await audit(tx, "CALENDAR_WRITE", guest ? undefined : actor, id);
  if (x.action === "consent") {
    await withdrawConsent(tx, a, x.withdraw);
    await event(tx, id, "CONSENT");
    a = await tx.appointment.update({ where, data: next });
  } else if (x.action === "move" || x.action === "reschedule") {
    if (!mutable(status)) reject("stale");
    const slot = (await planner(tx, c, now, selection, a)).fit(x.start);
    if (!slot) reject("gone");
    await tx.appointmentSlot.deleteMany({ where: { appointment_id: id } });
    await tx.appointmentSlot.createMany({
      data: slot.slots.map((s) => ({ ...s, appointment_id: id })),
    });
    await tx.appointmentLink.updateMany({
      where: {
        appointment_id: id,
        revoked_utc: null,
        expires_utc: { gt: new Date(now) },
      },
      data: { expires_utc: new Date(x.start + 7 * day) },
    });
    await event(tx, id, "MOVED", guest ? undefined : actor, {
      from: +a.start_utc,
      to: x.start,
    });
    a = await tx.appointment.update({
      where,
      data: { ...next, ...slot.times, needs_notice: true },
    });
    notify = true;
  } else if (x.action === "cancel" || x.action === "transition") {
    const to = x.action === "cancel" ? "CANCELLED_BY_PATIENT" : x.to;
    if (!canChange(status, to, !guest, +a.start_utc, now))
      reject(guest && mutable(status) ? "call" : "stale");
    if (to === "CONFIRMED") {
      const appointment_slots = await tx.appointmentSlot.findMany({
        where: { appointment_id: id },
        select: { staff_id: true, chair_id: true },
      });
      if (impacted({ ...a, appointment_slots }, c)) reject("blocked");
    }
    const reason = x.action === "transition" ? x.reason : undefined;
    if (["REJECTED", "CANCELLED_BY_CLINIC", "EXPIRED"].includes(to) && !reason)
      reject("reason");
    const alternative = x.action === "transition" ? x.alternative : undefined;
    if (
      to === "REJECTED" &&
      (!alternative ||
        !(await planner(tx, c, now, selection, a)).fit(alternative))
    )
      reject("suggest");
    if (
      [
        "REJECTED",
        "CANCELLED_BY_CLINIC",
        "CANCELLED_BY_PATIENT",
        "EXPIRED",
      ].includes(to)
    )
      await tx.appointmentSlot.deleteMany({ where: { appointment_id: id } });
    notify = [
      "REJECTED",
      "CONFIRMED",
      "CANCELLED_BY_CLINIC",
      "CANCELLED_BY_PATIENT",
      "EXPIRED",
    ].includes(to);
    await event(tx, id, to, guest ? undefined : actor, { reason, alternative });
    a = await tx.appointment.update({
      where,
      data: {
        ...next,
        status: to,
        needs_notice: guest ? false : notify || a.needs_notice,
      },
    });
  } else if (x.action === "reissue") {
    const token = await issue(tx, a);
    await event(tx, id, "REISSUED", actor);
    await tx.appointment.update({ where, data: next });
    await queue(tx, a, "PATIENT");
    return { token };
  } else if (x.action === "notified") {
    if (!a.needs_notice) reject("stale");
    await event(tx, id, "NOTIFIED", actor);
    await tx.appointment.update({
      where,
      data: { ...next, needs_notice: false },
    });
  } else if (x.action === "recall") {
    if (
      status !== "COMPLETED" ||
      (x.date &&
        (x.date < dateKey(now) || x.date > dateKey(now + 5 * 366 * day)))
    )
      reject("bad");
    await tx.appointment.update({
      where,
      data: {
        ...next,
        recall_due_utc: x.date ? new Date(midnight(x.date)) : null,
      },
    });
    await event(tx, id, "RECALL", actor, { date: x.date });
  }
  if (notify) await queue(tx, a, "PATIENT");
  if (guest && notify) await queue(tx, a, "TEAM");
  return guest ? receipt(tx, a, now) : { ok: true };
}
export async function booking(x: Cmd, actor?: Actor) {
  try {
    return await calendarDb().$transaction(
      async (tx) => {
        // Serialize one small clinic's changes, including phone limits, availability and leave.
        const rows = await tx.$queryRaw<
          { id: string }[]
        >`SELECT id FROM settings WHERE name='calendar' FOR UPDATE`;
        if (rows.length !== 1) reject("unavailable");
        const now = Date.now();
        await expire(tx, now);
        if (x.action === "lookup") return lookup(tx, x.code, now);
        return operate(tx, await configuration(tx), x, now, actor);
      },
      { isolationLevel: "ReadCommitted", maxWait: 30000, timeout: 15000 },
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      reject("gone");
    throw error;
  }
}
