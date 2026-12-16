import { allowBooking, visibility } from "../catalog/data";
import { calendarDb, type Tx } from "../auth/db";
import {
  allowed,
  dateKey,
  day,
  hoursFor,
  midnight,
  minute,
  overlap,
  policy,
  reject,
  unit,
  type ServiceChoice,
} from "./rules";
import type { Appointment } from "../generated/prisma/client";

const offered = {
  visible: true,
  booking_mode: { not: "OFFLINE" as const },
  ...(process.env.VTS_ENV === "local" && process.env.NODE_ENV !== "production"
    ? {}
    : { sample: false }),
};
const team = {
  service_staff: {
    where: { assigned: true, staff: { active: true } },
    include: { staff: true },
    orderBy: { staff: { code: "asc" as const } },
  },
};
// Stable staff code from prisma/scenario.ts. Never infer the lead from a name or sort order.
const consultationLead = "LAB-A";
export async function catalog(
  audience: "office" | "guest" = "office",
): Promise<ServiceChoice[]> {
  const internalOnly =
    audience === "guest" &&
    (await visibility(calendarDb())).hidden.includes("dich-vu");
  const rows = await calendarDb().service.findMany({
    where: {
      ...offered,
      ...(internalOnly ? { slug: { startsWith: "lab-" } } : {}),
    },
    include: team,
    orderBy: { slug: "asc" },
  });
  return rows
    .sort(
      (a, b) =>
        Number(b.slug.startsWith("lab-")) - Number(a.slug.startsWith("lab-")),
    )
    .map((s) => ({
      id: s.id,
      name: s.name_vi,
      slug: s.slug,
      consult: s.booking_mode === "CONSULT_ONLY",
      choice: /^lab-[012]$/.test(s.slug) ? Number(s.slug.slice(4)) : undefined,
      doctors: s.service_staff
        .filter(
          (x) =>
            x.duty === "LEAD" &&
            (audience === "office" || x.staff.code === consultationLead),
        )
        .map((x) => ({ id: x.staff.id, name: x.staff.display_name })),
    }))
    .filter((s) => s.doctors.length);
}
export async function configuration(tx: Tx) {
  const setting = await tx.setting.findUniqueOrThrow({
    where: { name: "calendar" },
  });
  const p = policy.parse(setting.value);
  const shifts = await tx.workingHours.findMany({
    where: { retired: false },
    orderBy: [{ weekday: "asc" }, { from_minute: "asc" }],
  });
  const open = shifts
    .filter((x) => !x.staff_id)
    .map(({ weekday, from_minute, to_minute }) => ({
      weekday,
      from_minute,
      to_minute,
    }));
  const blocks = await tx.timeOff.findMany();
  const chairs = await tx.chair.findMany({
    where:
      process.env.VTS_ENV === "local"
        ? { code: { startsWith: "G" } }
        : undefined,
    orderBy: { code: "asc" },
  });
  return { p, shifts, open, blocks, chairs };
}
export type Config = Awaited<ReturnType<typeof configuration>>;
export async function planner(
  tx: Tx,
  c: Config,
  now: number,
  selection: {
    service: string;
    doctor?: string;
    chair?: string;
    consultation?: boolean;
  },
  old?: Appointment,
) {
  const service = await tx.service.findFirst({
    where: { ...offered, id: selection.service },
    include: team,
  });
  if (!service) reject("gone");
  if (selection.consultation) await allowBooking(tx, service.slug);
  const { p, shifts, open, blocks, chairs } = c;
  const active = chairs.filter(
    (x) => x.active && (!selection.chair || x.id === selection.chair),
  );
  const { needs_assistant } = service;
  const teamRows = service.service_staff;
  const leads = teamRows.filter(
    (x) =>
      x.duty === "LEAD" &&
      (!selection.consultation || x.staff.code === consultationLead) &&
      (!selection.doctor || selection.doctor === x.staff_id),
  );
  if (selection.consultation && leads.length !== 1) reject("gone");
  const assistants = teamRows.filter((x) => x.duty === "ASSIST");
  const busy = await tx.appointmentSlot.findMany({
    where: {
      appointment_id: old ? { not: old.id } : undefined,
      slot_utc: {
        gte: new Date(now),
        lte: new Date(now + (p.maxDays + 1) * day),
      },
    },
    select: { chair_id: true, staff_id: true, slot_utc: true },
  });
  const occupied = new Set(
    busy.flatMap((x) => [
      x.staff_id + ":" + +x.slot_utc,
      x.chair_id + ":" + +x.slot_utc,
    ]),
  );
  const duration = service.chair_minutes * minute;
  const size = Math.ceil((duration + service.cleanup_minutes * minute) / unit);
  function fit(start: number) {
    if (!allowed(start, now, p) || (old && +old.start_utc === start)) return;
    const end = start + size * unit;
    const contains = ([a, b]: number[]) => a <= start && end <= b;
    if (!hoursFor(start, open).some(contains)) return;
    const locks = blocks.filter((x) => overlap(start, end, x));
    if (locks.some((x) => !x.staff_id && !x.chair_id)) return;
    const slots = Array.from({ length: size }, (_, i) => start + unit * i);
    function free(id: string) {
      if (
        locks.some((x) => x.staff_id === id || x.chair_id === id) ||
        slots.some((t) => occupied.has(id + ":" + t))
      )
        return false;
      const personal = shifts.filter((x) => x.staff_id === id);
      return !personal.length || hoursFor(start, personal).some(contains);
    }
    const chair = active.find((x) => free(x.id));
    if (!chair) return;
    for (const lead of leads) {
      if (!free(lead.staff_id)) continue;
      const helper = needs_assistant
        ? assistants.find(
            (x) => x.staff_id !== lead.staff_id && free(x.staff_id),
          )
        : null;
      if (needs_assistant && !helper) continue;
      return {
        times: {
          start_utc: new Date(start),
          end_utc: new Date(start + duration),
          blocked_until_utc: new Date(end),
          lead_staff_id: lead.staff_id,
        },
        slots: slots.flatMap((t) => [
          {
            staff_id: lead.staff_id,
            chair_id: chair.id,
            slot_utc: new Date(t),
            duty: "LEAD" as const,
          },
          ...(helper
            ? [
                {
                  staff_id: helper.staff_id,
                  chair_id: null,
                  slot_utc: new Date(t),
                  duty: "ASSIST" as const,
                },
              ]
            : []),
        ]),
      };
    }
  }
  function list() {
    const first = midnight(dateKey(now));
    return {
      days: Array.from({ length: p.maxDays + 1 }, (_, i) => {
        const at = first + i * day,
          times: number[] = [];
        for (const [a, b] of hoursFor(at, open)) {
          for (let t = Math.ceil(a / unit) * unit; t < b; t += unit)
            if (fit(t)) times.push(t);
        }
        return { date: dateKey(at), times };
      }),
    };
  }
  return { fit, list, service };
}
export function impacted(
  a: {
    start_utc: Date;
    blocked_until_utc: Date;
    appointment_slots: { staff_id: string; chair_id: string | null }[];
  },
  c: Config,
) {
  return (
    !hoursFor(+a.start_utc, c.open).some(
      ([x, y]) => x <= +a.start_utc && y >= +a.blocked_until_utc,
    ) ||
    a.appointment_slots.some(
      (s) =>
        c.chairs.some((ch) => !ch.active && ch.id === s.chair_id) ||
        c.blocks.some(
          (b) =>
            overlap(+a.start_utc, +a.blocked_until_utc, b) &&
            ((!b.staff_id && !b.chair_id) ||
              b.staff_id === s.staff_id ||
              (b.chair_id && b.chair_id === s.chair_id)),
        ),
    )
  );
}
