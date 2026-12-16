import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID, randomInt } from "node:crypto";
import { calendarDb, testing } from "../src/auth/db";
import { booking } from "../src/booking/service";
import { catalog } from "../src/booking/calendar";
import {
  command,
  day,
  unit,
  Problem,
  type Availability,
  type Receipt,
  type Cmd,
} from "../src/booking/rules";
import { lookup, byKey, issue, type Create } from "../src/booking/records";
process.env.VTS_TEST = "1";
if (!testing()) throw Error("Cần kho thử");
const db = calendarDb();
const query = <T>(data: Cmd) => booking(command.parse(data)) as Promise<T>;
const create = (x: Create) => query<{ receipt: Receipt; token: string }>(x);
const fault = (name: string) => (e: unknown) =>
  e instanceof Problem && e.message === name;
const fake = () => "000" + randomInt(1000000, 9999999);
async function run() {
  const grants = (
    await db.$queryRaw<Record<string, string>[]>`SHOW GRANTS`
  ).map((r) => Object.values(r)[0].replaceAll(String.fromCharCode(96), ""));
  assert(
    grants.every(
      (x) =>
        /^GRANT USAGE/.test(x) ||
        (!/ALL PRIVILEGES|GRANT OPTION|\.users |\.sessions |\.messages |\.\*/.test(
          x,
        ) &&
          (!x.includes("DELETE") || x.includes(".appointment_slots "))),
    ),
  );
  assert(
    grants.some(
      (x) =>
        x.includes("INSERT") &&
        x.includes(".audit_logs ") &&
        !/UPDATE|DELETE/.test(x),
    ),
  );
  console.log("Quyền lịch tách riêng. Chỉ được nhả ô trên appointment_slots.");
  const [one, , double] = await catalog();
  const doc = one.doctors[0].id;
  const times = async (service: string, doctor?: string) => {
    const available = doctor
      ? ((await booking(
          { action: "staffSlots", service, doctor },
          { id: randomUUID(), role: "ASSOCIATE" },
        )) as Availability)
      : await query<Availability>({ action: "slots", service });
    return available.days.flatMap((x) => x.times);
  };
  const possible = (await times(double.id)).filter(
    (t) => t > Date.now() + 2 * day,
  );
  const starts = possible.filter(
    (t, i) => i === 0 || t - possible[i - 1] > unit,
  );
  assert(starts.length >= 7);
  const start = starts[0];
  const base: Create = {
    action: "create",
    person: {
      name: "Kiểm thử",
      mobile: fake(),
      email: "",
      note: "LAB",
      relative: false,
      child: false,
      guardian: "",
      relation: "",
    },
    consent: { processing: true },
    service: double.id,
    doctor: doc,
    key: randomUUID(),
    start,
    locale: "vi",
    website: "",
  };
  for (const extra of [
    { website: "bot" },
    { consent: undefined },
    { consent: { processing: false } },
    { consent: { processing: true, marketing: true } },
    { consent: { processing: true, reminder: true } },
    { id: randomUUID() },
  ])
    assert(!command.safeParse({ ...base, ...extra }).success);
  const requests = Array.from({ length: 20 }, () => ({
    ...base,
    key: randomUUID(),
    person: { ...base.person, mobile: fake() },
  }));
  const results = await Promise.allSettled(requests.map(create));
  const winners = results.filter((r) => r.status === "fulfilled");
  assert.equal(winners.length, 1);
  assert.equal(
    results.filter((r) => r.status === "rejected" && fault("gone")(r.reason))
      .length,
    19,
  );
  const { receipt, token } = winners[0].value;
  console.log("BR-01 • 20 yêu cầu cùng giờ, 1 giữ chỗ, 19 bị từ chối do trùng");
  const a = await db.appointment.findUniqueOrThrow({
    where: { code: receipt.code },
    include: { appointment_slots: true, consents: true },
  });
  assert.equal(a.appointment_slots.length, 8);
  assert.equal(a.consents.length, 1);
  assert.equal(a.consents[0].purpose, "PROCESS");
  assert.equal(a.consents[0].decision, true);
  assert.equal(a.consents[0].policy_version, "GD4-local-2");
  assert(!receipt.reminder && !receipt.marketing);
  assert.equal(a.needs_notice, false);
  const helper = one.doctors[1].id;
  const publicChoices = await catalog("guest");
  assert(
    publicChoices.length &&
      publicChoices.every(
        (s) => s.doctors.length === 1 && s.doctors[0].id === doc,
      ),
  );
  assert.equal(a.lead_staff_id, doc);
  await assert.rejects(
    query({ action: "staffSlots", service: one.id }),
    fault("denied"),
  );
  await assert.rejects(
    query({ action: "slots", service: one.id, doctor: helper }),
    fault("gone"),
  );
  await assert.rejects(
    create({
      ...base,
      service: one.id,
      doctor: helper,
      start: starts[1],
      key: randomUUID(),
    }),
    fault("gone"),
  );
  console.log(
    "Tư vấn trực tiếp • chỉ bác sĩ chính, từ chối đổi bác sĩ từ máy khách.",
  );
  const free = await times(one.id, helper);
  assert(!free.includes(start) && !free.includes(start + unit * 3));
  assert(
    !free.some(
      (t) =>
        [12, 13].includes(new Date(t + 7 * 3600000).getUTCHours()) &&
        new Date(t + 7 * 3600000).getUTCHours() * 60 +
          new Date(t).getUTCMinutes() <
          810,
    ),
  );
  const lead = a.appointment_slots.find((s) => s.chair_id)!;
  for (const change of [
    { staff_id: helper, chair_id: lead.chair_id },
    { staff_id: doc, chair_id: null, duty: "ASSIST" as const },
  ]) {
    await assert.rejects(
      db.appointmentSlot.create({
        data: { ...lead, id: randomUUID(), ...change },
      }),
      (e: unknown) => (e as { code: string }).code === "P2002",
    );
  }
  console.log(
    "BR-02 / 03 • cả hai người và giờ dọn bị giữ, MySQL chặn ghi trùng",
  );
  const again = { ...base, start: starts[1], key: randomUUID() };
  const pair = await Promise.all([create(again), create(again)]);
  assert.equal(pair[0].receipt.code, pair[1].receipt.code);
  assert.equal(pair[0].token, pair[1].token);
  await assert.rejects(
    create({ ...again, start: starts[2] }),
    fault("changed"),
  );
  await assert.rejects(
    query({ action: "move", token, revision: 1, start: starts[1] }),
    fault("gone"),
  );
  assert.equal((await query<Receipt>({ action: "view", token })).start, start);
  await assert.rejects(
    query({ action: "view", token: "f".repeat(64) }),
    fault("invalid"),
  );
  await assert.rejects(query({ action: "detail", id: a.id }), fault("denied"));
  await db.appointmentLink.updateMany({
    where: { appointment_id: a.id },
    data: { expires_utc: new Date(Date.now() - 1) },
  });
  await assert.rejects(query({ action: "view", token }), fault("invalid"));
  await db.appointmentLink.updateMany({
    where: { appointment_id: a.id },
    data: { expires_utc: new Date(start) },
  });
  const number = fake();
  const batch = await Promise.allSettled(
    starts.slice(2, 5).map((start, i) =>
      create({
        ...base,
        key: randomUUID(),
        person: {
          ...base.person,
          mobile: i ? number : "+84" + number.slice(1),
        },
        start,
      }),
    ),
  );
  assert.equal(batch.filter((x) => x.status === "fulfilled").length, 2);
  assert(
    batch.some((r) => r.status === "rejected" && fault("limit")(r.reason)),
  );
  for (const r of [
    winners[0].value,
    pair[0],
    ...batch.flatMap((x) => (x.status === "fulfilled" ? [x.value] : [])),
  ])
    await query({ action: "cancel", token: r.token, revision: 1 });
  assert((await times(one.id, helper)).includes(start));
  const pending = await create({
    ...base,
    key: randomUUID(),
    start: starts[6],
  });
  const hold = await db.appointment.findUniqueOrThrow({
    where: { code: pending.receipt.code },
  });
  const code = hold.code;
  assert.match(code, /^[A-HJ-NP-Z2-9]{3}(-[A-HJ-NP-Z2-9]{3}){2}$/);
  assert.deepEqual(
    await query({
      action: "lookup",
      code: code.replaceAll("-", "").toLowerCase(),
    }),
    {
      code,
      status: "PENDING",
      start: pending.receipt.start,
      doctor: pending.receipt.doctor,
      expiresAt: pending.receipt.start + 7 * day,
    },
  );
  // Simulate a visit at a different time from its booking and later follow-up.
  await assert.rejects(
    db.$transaction(async (tx) => {
      const id = hold.id;
      const finished = Date.now() - day;
      const until = finished + 14 * day;
      const completed = await tx.appointment.update({
        where: { id },
        data: { status: "COMPLETED" },
      });
      await assert.rejects(lookup(tx, code, finished), fault("invalid"));
      await tx.appointmentEvent.createMany({
        data: [
          {
            appointment_id: id,
            event_type: "COMPLETED",
            created_utc: new Date(finished),
          },
          {
            appointment_id: id,
            event_type: "RECALL",
            created_utc: new Date(finished + day),
          },
        ],
      });
      assert.deepEqual(await lookup(tx, code, until - 1), {
        code,
        status: "COMPLETED",
        start: pending.receipt.start,
        doctor: pending.receipt.doctor,
        expiresAt: until,
      });
      for (const now of [until, until + day]) {
        await assert.rejects(lookup(tx, code, now), fault("invalid"));
      }
      const reissued = await issue(tx, completed);
      await assert.rejects(
        byKey(tx, pending.token, Date.now()),
        fault("invalid"),
      );
      assert.equal((await byKey(tx, reissued, Date.now())).status, "COMPLETED");
      await tx.appointmentLink.updateMany({
        where: { appointment_id: id, revoked_utc: null },
        data: { expires_utc: new Date(until + day) },
      });
      await assert.rejects(byKey(tx, reissued, until), fault("invalid"));
      const legacy =
        "VTS-" + randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase();
      const old = await tx.appointment.create({
        data: {
          ...completed,
          id: randomUUID(),
          code: legacy,
          snapshot: {},
          patient_guardian_enc: null,
          symptoms_enc: null,
        },
      });
      await tx.appointmentEvent.create({
        data: {
          appointment_id: old.id,
          event_type: "COMPLETED",
          created_utc: new Date(finished),
        },
      });
      assert.equal((await lookup(tx, legacy, finished)).status, "COMPLETED");
      await assert.rejects(lookup(tx, legacy, until), fault("invalid"));
      assert.equal(
        await tx.appointment.count({ where: { id, status: "COMPLETED" } }),
        1,
      );
      throw Error("rollback_lookup");
    }),
    /rollback_lookup/,
  );
  console.log(
    "BR-07 • tra cứu tối thiểu, còn hạn trước mốc 14 ngày 1 ms, khóa đúng mốc, giữ lịch nội bộ",
  );
  const { expire } = await import("../src/booking/desk");
  // Simulate time in a rolled-back transaction under vts_checks.
  await assert.rejects(
    db.$transaction(async (tx) => {
      await expire(tx, +hold.warn_at_utc + 1);
      assert.equal(
        (await tx.appointment.findUniqueOrThrow({ where: { id: hold.id } }))
          .status,
        "PENDING",
      );
      assert.equal(
        await tx.appointmentSlot.count({ where: { appointment_id: hold.id } }),
        8,
      );
      await expire(tx, +hold.start_utc + 1);
      assert.equal(
        (await tx.appointment.findUniqueOrThrow({ where: { id: hold.id } }))
          .status,
        "EXPIRED",
      );
      assert.equal(
        await tx.appointmentSlot.count({ where: { appointment_id: hold.id } }),
        0,
      );
      throw new Error("rollback_clock");
    }),
    /rollback_clock/,
  );
  await query({ action: "cancel", token: pending.token, revision: 1 });
  console.log(
    "BR-05 • quá cảnh báo vẫn giữ chỗ, quá giờ hẹn mới hết hạn và nhả ô",
  );
  console.log(
    "BR-06 / 07 / 08 • 2 lịch chờ, liên kết sai hoặc hết hạn bị chặn, gửi lại chỉ một mã, đổi trùng giữ nguyên, hủy nhả ô",
  );
}
run()
  .catch((e) => {
    console.error(
      e.code ?? e.name,
      e.message?.slice(0, 90),
      e.stack
        ?.split("\n")
        .filter((x: string) => x.includes("verify-booking.ts")),
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
