import { demoClient } from "./local";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import original from "../src/i18n/original.json";
const demo = demoClient(true);
if (!/^[0-9a-f]{64}$/.test(process.env.CHECK_MIGRATOR ?? ""))
  throw Error("Chưa có cấu hình kho thử");
const checks = new PrismaClient({
  adapter: new PrismaMariaDb({
    host: "127.0.0.1",
    port: 33169,
    user: "vts_checks_migrate",
    password: process.env.CHECK_MIGRATOR,
    database: "vts_checks",
    cachingRsaPublicKey: "mysql-public.pem",
    timezone: "Z",
  }),
});
for (const db of [demo, checks]) {
  try {
    await db.$transaction(async (tx) => {
      const name = "calendar";
      if (await tx.setting.findUnique({ where: { name } })) return;
      const people = [];
      for (const [i, code] of ["A", "B"].entries()) {
        people.push(
          await tx.staff.create({
            data: {
              code: "LAB-" + code,
              display_name: i ? "Bác sĩ phụ (mẫu)" : original.doctor,
              active: true,
            },
          }),
        );
        await tx.chair.create({ data: { code: "G" + (1 + i), active: true } });
      }
      for (const [i, name_vi] of original.booking.needs.entries()) {
        const service = await tx.service.create({
          data: {
            slug: "lab-" + i,
            name_vi,
            service_group: "LAB",
            chair_minutes: i === 2 ? 45 : 30,
            cleanup_minutes: 15,
            booking_mode: i === 2 ? "CONSULT_ONLY" : "DIRECT",
            needs_assistant: i === 2,
            visible: true,
            sample: true,
          },
        });
        for (const [j, p] of people.entries())
          await tx.serviceStaff.create({
            data: {
              staff_id: p.id,
              service_id: service.id,
              duty: i === 2 && j ? "ASSIST" : "LEAD",
            },
          });
      }
      for (let weekday = 1; weekday <= 6; weekday++)
        for (const [from_minute, to_minute] of [
          [480, 720],
          [810, 1050],
        ])
          await tx.workingHours.create({
            data: { weekday, from_minute, to_minute },
          });
      await tx.setting.create({
        data: { name, value: { minHours: 2, maxDays: 60, warnHours: 4 } },
      });
    });
  } finally {
    await db.$disconnect();
  }
}
console.log("Đã chuẩn bị lịch mẫu riêng cho hai kho cục bộ.");
