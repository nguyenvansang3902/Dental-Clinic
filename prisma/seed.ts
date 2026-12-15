import { demoClient } from "./local";
import type { BookingMode } from "../src/generated/prisma/client";

// Dữ liệu tập dượt. Tất cả đều ẩn. Thời lượng, phạm vi và người thực hiện chờ bác sĩ duyệt.
const services: [string, string, string, number, boolean, BookingMode][] = [
  ["kham", "Khám và tư vấn", "Khám", 30, false, "DIRECT"],
  ["cao-voi", "Cạo vôi, đánh bóng", "Dự phòng", 30, false, "DIRECT"],
  ["tram", "Trám răng thẩm mỹ", "Bảo tồn", 45, false, "DIRECT"],
  ["tuy", "Điều trị tủy", "Bảo tồn", 60, true, "CONSULT_ONLY"],
  ["nho", "Nhổ răng thường", "Tiểu phẫu", 30, true, "CONSULT_ONLY"],
  ["khon", "Nhổ răng khôn", "Tiểu phẫu", 60, true, "CONSULT_ONLY"],
  ["nha-chu", "Điều trị nha chu", "Nha chu", 45, false, "CONSULT_ONLY"],
  ["tay-trang", "Tẩy trắng", "Thẩm mỹ", 60, false, "CONSULT_ONLY"],
  ["su", "Bọc răng sứ, dán sứ", "Phục hình", 60, true, "CONSULT_ONLY"],
  ["cau", "Cầu răng", "Phục hình", 60, true, "CONSULT_ONLY"],
  ["ham", "Hàm tháo lắp", "Phục hình", 45, false, "CONSULT_ONLY"],
  ["implant", "Implant", "Phục hình", 90, true, "CONSULT_ONLY"],
  [
    "chinh-nha",
    "Chỉnh nha (mắc cài, khay trong)",
    "Chỉnh nha",
    45,
    true,
    "CONSULT_ONLY",
  ],
  [
    "tre-em",
    "Nha khoa trẻ em (trám phòng ngừa, fluor)",
    "Dự phòng",
    30,
    false,
    "DIRECT",
  ],
  ["dau-cap", "Xử trí đau cấp", "Khẩn", 30, true, "OFFLINE"],
];
const db = demoClient(true);
try {
  await db.$transaction(
    async (tx) => {
      const people = [];
      for (const code of ["A", "B"]) {
        const create = {
          code: "DEMO-" + code,
          display_name: "Bác sĩ mẫu " + code,
        };
        people.push(
          await tx.staff.upsert({
            where: { code: create.code },
            update: {},
            create,
          }),
        );
        await tx.chair.upsert({
          where: { code: create.code },
          update: {},
          create: { code: create.code },
        });
      }
      for (const [
        slug,
        name_vi,
        service_group,
        chair_minutes,
        needs_assistant,
        booking_mode,
      ] of services) {
        const service = await tx.service.upsert({
          where: { slug },
          update: {},
          create: {
            slug,
            name_vi,
            service_group,
            chair_minutes,
            needs_assistant,
            booking_mode,
            cleanup_minutes: 15,
          },
        });
        if (!service.sample) continue;
        for (const [idx, person] of people.entries()) {
          const create = {
            staff_id: person.id,
            service_id: service.id,
            duty:
              idx && needs_assistant ? ("ASSIST" as const) : ("LEAD" as const),
          };
          await tx.serviceStaff.upsert({
            where: { service_id_staff_id_duty: create },
            update: {},
            create,
          });
        }
      }
      const name = "demo.booking";
      await tx.setting.upsert({
        where: { name },
        update: {},
        create: {
          name,
          value: {
            timezone: "Asia/Ho_Chi_Minh",
            slotMinutes: 15,
            minHours: 2,
            maxDays: 60,
            warningWorkingHours: 4,
            maxPending: 2,
            callBeforeHours: 3,
          },
        },
      });
    },
    { timeout: 20000 },
  );
  console.log(
    "Đã chuẩn bị 15 dịch vụ mẫu, 2 nhân sự mẫu, 2 ghế mẫu. Không tạo tài khoản đăng nhập.",
  );
} finally {
  await db.$disconnect();
}
