import type { Tx } from "../auth/db";
import { impacted, type Config } from "./calendar";
import {
  dateKey,
  day,
  midnight,
  mutable,
  reject,
  type Cmd,
  type Shift,
} from "./rules";
import { activeKey, audit, event, person, reveal, type Actor } from "./records";
import type { Appointment } from "../generated/prisma/client";
export async function desk(
  tx: Tx,
  c: Config,
  now: number,
  date: string,
  actor: Actor,
) {
  const start = midnight(date),
    end = start + 7 * day;
  if (!Number.isFinite(start) || Math.abs(start - now) > 730 * day)
    reject("bad");
  const people = await tx.staff.findMany({
    where: { active: true },
    orderBy: { code: "asc" },
    select: { id: true, display_name: true },
  });
  const rows = await tx.appointment.findMany({
    where: {
      OR: [
        { start_utc: { gte: new Date(start), lt: new Date(end) } },
        { status: { in: ["PENDING", "CONFIRMED", "ARRIVED"] } },
        { needs_notice: true },
        { recall_due_utc: { lt: new Date(midnight(dateKey(now)) + day) } },
      ],
    },
    include: {
      appointment_slots: {
        select: { staff_id: true, chair_id: true, duty: true },
      },
      service: { select: { name_vi: true } },
    },
    orderBy: { start_utc: "asc" },
  });
  await audit(tx, "CALENDAR_VIEW", actor);
  return {
    policy: c.p,
    open: c.open,
    people,
    chairs: c.chairs,
    now,
    alerts: await tx.delivery.count({
      where: { delivered_utc: null, attempts: { gt: 0 } },
    }),
    items: rows.map((a) => ({
      id: a.id,
      revision: a.revision,
      code: a.code,
      status: a.status,
      doctor: a.lead_staff_id,
      staff: Array.from(new Set(a.appointment_slots.map((x) => x.staff_id))),
      chair: a.appointment_slots.find((x) => x.chair_id)?.chair_id,
      start: +a.start_utc,
      end: +a.end_utc,
      created: +a.created_utc,
      service: a.service.name_vi,
      notice: a.needs_notice,
      warning: a.status === "PENDING" && +a.warn_at_utc <= now,
      affected: mutable(a.status) && impacted(a, c),
      recall: a.recall_due_utc ? +a.recall_due_utc : null,
    })),
  };
}
export type Desk = Awaited<ReturnType<typeof desk>>;
export type Item = Desk["items"][number];
export async function detail(
  tx: Tx,
  a: Appointment,
  actor: Actor,
  now: number,
) {
  await audit(tx, "CONTACT_VIEW", actor, a.id);
  return {
    person: person(a),
    locale: a.locale,
    source: a.source,
    note: a.symptoms_enc ? reveal<string>(a.id, a.symptoms_enc) : "",
    token: await activeKey(tx, a.id, now),
    events: (
      await tx.appointmentEvent.findMany({
        where: { appointment_id: a.id },
        orderBy: { created_utc: "desc" },
      })
    ).map((x) => ({
      type: x.event_type,
      at: +x.created_utc,
      ...(x.change_enc
        ? reveal<{
            from?: number;
            to?: number;
            reason?: string;
            alternative?: number;
          }>(a.id, x.change_enc)
        : {}),
    })),
  };
}
export type Detail = Awaited<ReturnType<typeof detail>>;
export function checkHours(open: Shift[]) {
  if (
    open.some((x, i) =>
      open
        .slice(0, i)
        .some(
          (y) =>
            x.weekday === y.weekday &&
            x.from_minute < y.to_minute &&
            x.to_minute > y.from_minute,
        ),
    )
  )
    reject("bad");
}
export async function configure(
  tx: Tx,
  c: Config,
  actor: Actor,
  x: Extract<Cmd, { action: "schedule" | "lock" }>,
  now: number,
) {
  if (actor.role !== "OWNER") reject();
  if (x.action === "schedule") {
    checkHours(x.open);
    if (x.chairs.some((id) => !c.chairs.some((ch) => ch.id === id)))
      reject("bad");
    await tx.setting.update({
      where: { name: "calendar" },
      data: { value: x.policy, actor_id: actor.id },
    });
    for (const ch of c.chairs)
      await tx.chair.update({
        where: { id: ch.id },
        data: { active: x.chairs.includes(ch.id) },
      });
    await tx.workingHours.updateMany({
      where: { staff_id: null, retired: false },
      data: { retired: true },
    });
    await tx.workingHours.createMany({ data: x.open });
  } else {
    if (
      x.end <= x.start ||
      x.end <= now ||
      x.end - x.start > 90 * day ||
      (x.staff && x.chair)
    )
      reject("bad");
    if (
      (x.staff &&
        !(await tx.staff.findFirst({
          where: { active: true, id: x.staff },
        }))) ||
      (x.chair && !c.chairs.some((y) => y.id === x.chair))
    )
      reject("bad");
    await tx.timeOff.create({
      data: {
        staff_id: x.staff,
        chair_id: x.chair,
        start_utc: new Date(x.start),
        end_utc: new Date(x.end),
      },
    });
  }
  await audit(tx, "SCHEDULE_WRITE", actor);
  return { ok: true };
}
export async function expire(tx: Tx, now: number) {
  const expired = await tx.appointment.findMany({
    where: { status: "PENDING", start_utc: { lt: new Date(now) } },
    select: { id: true },
  });
  for (const { id } of expired) {
    await tx.appointment.update({
      where: { id },
      data: { status: "EXPIRED", revision: { increment: 1 } },
    });
    await tx.appointmentSlot.deleteMany({ where: { appointment_id: id } });
    await event(tx, id, "EXPIRED", undefined, { reason: "PAST" });
  }
}
