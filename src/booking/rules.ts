import { z } from "zod";
import type { AppointmentStatus as Status } from "../generated/prisma/client";
import { contact } from "../ui/demo";
export const minute = 60000,
  hour = 60 * minute,
  day = 24 * hour,
  unit = 15 * minute;
export const dateKey = (t: number) =>
  new Date(t + 7 * hour).toISOString().slice(0, 10);
export const midnight = (date: string) => Date.parse(date + "T00:00:00+07:00");
export const weekday = (t: number) => new Date(t + 7 * hour).getUTCDay() || 7;
export const clock = (t: number) =>
  new Date(t + 7 * hour).toISOString().slice(11, 16);
export const shortDate = (t: number) =>
  dateKey(t).split("-").reverse().slice(0, 2).join("/");
export const when = (t: number) =>
  clock(t) + " · " + dateKey(t).split("-").reverse().join("/");
export const canonical = (phone: string) =>
  phone.replace(/^0/, "+84").replace(/^\+840(?=\d{9,10}$)/, "+84");
export const shifts = z
  .strictObject({
    weekday: z.int().min(1).max(7),
    from_minute: z.int().min(0).max(1439),
    to_minute: z.int().positive().max(1440),
  })
  .refine((x) => x.from_minute < x.to_minute);
export type Shift = z.infer<typeof shifts>;
export const policy = z.strictObject({
  minHours: z.int().min(1).max(72),
  maxDays: z.int().min(4).max(120),
  warnHours: z.int().min(1).max(24),
});
export type Policy = z.infer<typeof policy>;
export function allowed(t: number, now: number, p: Policy) {
  return (
    t % unit === 0 && t >= now + p.minHours * hour && t <= now + p.maxDays * day
  );
}
export function hoursFor(t: number, rows: Shift[]) {
  const start = midnight(dateKey(t));
  return rows
    .filter((r) => r.weekday === weekday(t))
    .map((r) => [start + r.from_minute * minute, start + r.to_minute * minute]);
}
export type Block = {
  start_utc: Date;
  end_utc: Date;
  staff_id: string | null;
  chair_id: string | null;
};
export const overlap = (start: number, end: number, b: Block) =>
  +b.start_utc < end && +b.end_utc > start;
export function warning(
  now: number,
  rows: Shift[],
  blocks: Block[],
  duration: number,
) {
  let left = duration * hour;
  for (let i = 0; i < 366; i++) {
    for (const [a, b] of hoursFor(now + i * day, rows).sort(
      (a, b) => a[0] - b[0],
    )) {
      let start = Math.max(now, a);
      for (const block of blocks
        .filter((r) => !r.staff_id && !r.chair_id && overlap(a, b, r))
        .sort((a, b) => +a.start_utc - +b.start_utc)) {
        const span = Math.max(0, +block.start_utc - start);
        if (left <= span) return start + left;
        left -= span;
        start = Math.max(start, +block.end_utc);
      }
      if (start >= b) continue;
      if (left <= b - start) return start + left;
      left -= b - start;
    }
  }
  throw Error("schedule");
}
const transitions: Record<Status, Status[]> = {
  PENDING: ["CONFIRMED", "EXPIRED", "REJECTED", "CANCELLED_BY_PATIENT"],
  CONFIRMED: [
    "ARRIVED",
    "CANCELLED_BY_PATIENT",
    "CANCELLED_BY_CLINIC",
    "NO_SHOW",
  ],
  ARRIVED: ["COMPLETED"],
  COMPLETED: [],
  EXPIRED: [],
  REJECTED: [],
  CANCELLED_BY_PATIENT: [],
  CANCELLED_BY_CLINIC: [],
  NO_SHOW: [],
};
export const mutable = (s: Status) => s === "PENDING" || s === "CONFIRMED";
export function canChange(
  from: Status,
  to: Status,
  staff: boolean,
  start: number,
  now: number,
) {
  if (!transitions[from].includes(to)) return false;
  if (to === "CANCELLED_BY_PATIENT") return !staff && start - now >= 3 * hour;
  return staff && (to !== "NO_SHOW" || now >= start);
}
const uuid = z.uuid(),
  instant = z.int().positive().max(4102444800000).multipleOf(unit),
  secret = z.string().regex(/^[a-f0-9]{64}$/);
const choose = {
  service: uuid,
  doctor: uuid.optional(),
};
const book = {
  ...choose,
  start: instant,
  person: contact,
  locale: z.enum(["vi", "en", "zh"]),
  consent: z.strictObject({
    processing: z.literal(true),
  }),
  key: uuid,
  website: z.literal(""),
};
const own = { token: secret },
  ref = { id: uuid },
  rev = { revision: z.int().positive() },
  appointment = { ...ref, ...rev },
  privateRef = { ...own, ...rev };
const comment = z.string().trim().min(2).max(200);
const source = z.enum(["PHONE", "WALK_IN"]);
export const lookupCode = z
  .string()
  .max(64)
  .transform((value) => value.replace(/[\s‐‑‒–—-]/gu, "").toUpperCase())
  .pipe(z.string().regex(/^(?:[A-HJ-NP-Z2-9]{9}|VTS[A-F0-9]{10})$/))
  .transform((value) =>
    value.length === 9
      ? [value.slice(0, 3), value.slice(3, 6), value.slice(6)].join("-")
      : "VTS-" + value.slice(3),
  );
export const command = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("slots"), ...choose }),
  z.strictObject({ action: z.literal("staffSlots"), ...choose }),
  z.strictObject({ action: z.literal("create"), ...book }),
  z.strictObject({ action: z.literal("lookup"), code: lookupCode }),
  z.strictObject({ action: z.literal("view"), ...own }),
  z.strictObject({ action: z.literal("cancel"), ...privateRef }),
  z.strictObject({ action: z.literal("move"), ...privateRef, start: instant }),
  z.strictObject({
    action: z.literal("consent"),
    ...privateRef,
    withdraw: z.enum(["REMINDER", "MARKETING"]),
  }),
  z.strictObject({ action: z.literal("options"), ...own }),
  z.strictObject({ action: z.literal("desk"), date: z.iso.date() }),
  z.strictObject({ action: z.literal("add"), source, ...book }),
  z.strictObject({
    action: z.literal("fromChat"),
    conversation: uuid,
    ...book,
  }),
  z.strictObject({ action: z.literal("detail"), ...ref }),
  z.strictObject({ action: z.literal("choices"), ...ref }),
  z.strictObject({
    action: z.literal("reschedule"),
    ...appointment,
    start: instant,
  }),
  z.strictObject({
    action: z.literal("transition"),
    ...appointment,
    to: z.enum([
      "CONFIRMED",
      "REJECTED",
      "ARRIVED",
      "COMPLETED",
      "NO_SHOW",
      "EXPIRED",
      "CANCELLED_BY_CLINIC",
    ]),
    reason: comment.optional(),
    alternative: instant.optional(),
  }),
  z.strictObject({ action: z.literal("notified"), ...appointment }),
  z.strictObject({
    action: z.literal("recall"),
    ...appointment,
    date: z.iso.date().nullable(),
  }),
  z.strictObject({
    action: z.literal("reissue"),
    ...appointment,
    verified: z.literal(true),
  }),
  z.strictObject({
    action: z.literal("lock"),
    staff: uuid.optional(),
    chair: uuid.optional(),
    start: instant,
    end: instant,
  }),
  z.strictObject({
    action: z.literal("schedule"),
    policy,
    open: z.array(shifts).min(1).max(28),
    chairs: z.array(uuid).min(1).max(50),
  }),
  z.strictObject({
    action: z.literal("subscribe"),
    endpoint: z.url({ protocol: /^https$/ }).max(1024),
    keys: z.strictObject({
      p256dh: z.string().regex(/^[\w-]{87}$/),
      auth: z.string().regex(/^[\w-]{22}$/),
    }),
  }),
]);
export type Cmd = z.infer<typeof command>;
export const isGuest = (op: string) =>
  [
    "slots",
    "create",
    "lookup",
    "view",
    "cancel",
    "move",
    "consent",
    "options",
  ].includes(op);
export const ownerOnly = (op: string) => ["lock", "schedule"].includes(op);
export class Problem extends Error {}
export function reject(code = "denied"): never {
  throw new Problem(code);
}
export type ServiceChoice = {
  slug?: string;
  consult?: boolean;
  choice?: number;
  id: string;
  name: string;
  doctors: { id: string; name: string }[];
};
export type Availability = { days: { date: string; times: number[] }[] };
export type AppointmentSummary = Pick<
  Receipt,
  "code" | "status" | "doctor" | "start"
> & {
  expiresAt: number;
};
export type Receipt = {
  code: string;
  calendarUid: string;
  status: Status;
  revision: number;
  start: number;
  end: number;
  service: string;
  doctor: string;
  reminder: boolean;
  marketing: boolean;
  reason?: string;
  alternative?: number;
  canCancel: boolean;
  completedUntil?: number;
};
