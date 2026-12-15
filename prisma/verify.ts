import { demoClient } from "./local";
import assert from "node:assert/strict";
const db = demoClient();
try {
  const demo = await db.service.findMany({
    where: { sample: true },
    include: { service_staff: true },
  });
  assert.equal(demo.length, 15);
  assert(
    demo.every(
      (s) =>
        !s.visible &&
        s.service_staff.length === 2 &&
        s.service_staff.some((r) => r.duty === "LEAD") &&
        s.service_staff.some((r) => r.duty === "ASSIST") === s.needs_assistant,
    ),
  );
  assert(
    demo
      .filter((s) => s.service_group === "Phục hình" || s.slug === "chinh-nha")
      .every((s) => s.booking_mode === "CONSULT_ONLY"),
  );
  for (const table of [db.staff, db.chair] as const)
    assert.equal(
      (
        await table.findMany({
          where: { active: false, code: { startsWith: "DEMO-" } },
        })
      ).length,
      2,
    );
  const keys = await db.$queryRaw<
    { fields: string }[]
  >`SELECT GROUP_CONCAT(column_name ORDER BY seq_in_index) AS fields FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='appointment_slots' AND non_unique=0 GROUP BY index_name`;
  for (const field of ["chair", "staff"])
    assert(keys.some((row) => row.fields === field + "_id,slot_utc"));
  console.log(
    "Đạt • 15 dịch vụ ẩn, phân công, ghế, khóa duy nhất cho ghế và người theo ô giờ.",
  );
} finally {
  await db.$disconnect();
}
