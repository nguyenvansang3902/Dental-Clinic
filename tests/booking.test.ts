import { test, expect, vi } from "vitest";
import {
  canChange,
  allowed,
  hour,
  day,
  minute,
  midnight,
  warning,
  dateKey,
  command,
  canonical,
} from "../src/booking/rules";
import { AppointmentStatus } from "../src/generated/prisma/enums";
const now = midnight("2026-12-16");
test("BR-03 / BR-05 · giờ Việt Nam, nghỉ trưa, chủ nhật và khóa ngày", () => {
  const shifts = [1, 2, 3, 4, 5, 6].flatMap((weekday) =>
    [
      [480, 720],
      [810, 1050],
    ].map(([from_minute, to_minute]) => ({ weekday, from_minute, to_minute })),
  );
  expect(dateKey(now - 1)).toBe("2026-12-15");
  expect(warning(now + 10 * hour, shifts, [], 4)).toBe(now + 15.5 * hour);
  expect(
    warning(
      now + 3 * day + 16.5 * hour,
      shifts,
      [
        {
          staff_id: null,
          chair_id: null,
          start_utc: new Date(now + 5 * day),
          end_utc: new Date(now + 6 * day),
        },
      ],
      4,
    ),
  ).toBe(now + 6 * day + 11 * hour);
});
test("BR-04 · biên đặt sớm, xa và cấu hình", () => {
  for (const [minHours, maxDays] of [
    [2, 60],
    [4, 20],
  ]) {
    const p = { minHours, maxDays, warnHours: 4 };
    for (const delta of [minHours * hour, maxDays * day])
      expect(allowed(now + delta, now, p)).toBe(true);
    for (const delta of [
      minHours * hour - 1,
      minHours * hour + minute,
      maxDays * day + 1,
    ])
      expect(allowed(now + delta, now, p)).toBe(false);
  }
});
test("BR-07 · mọi cặp trạng thái cho khách và nhân viên, hủy sát mốc 3 giờ", () => {
  const valid = [
    "PENDING-CONFIRMED",
    "PENDING-REJECTED",
    "PENDING-EXPIRED",
    "CONFIRMED-ARRIVED",
    "CONFIRMED-CANCELLED_BY_CLINIC",
    "CONFIRMED-NO_SHOW",
    "ARRIVED-COMPLETED",
  ];
  for (const a of Object.values(AppointmentStatus))
    for (const b of Object.values(AppointmentStatus)) {
      expect(canChange(a, b, true, now, now)).toBe(valid.includes(a + "-" + b));
      expect(canChange(a, b, false, now + 3 * hour, now)).toBe(
        ["PENDING", "CONFIRMED"].includes(a) && b === "CANCELLED_BY_PATIENT",
      );
      expect(canChange(a, b, false, now + 3 * hour - 1, now)).toBe(false);
    }
  expect(canChange("CONFIRMED", "NO_SHOW", true, now + 1, now)).toBe(false);
});
test("BR-07 · dán mã mới hoặc mã cũ chỉ cho phép tra cứu tóm tắt", () => {
  for (const [input, code] of [
    ["  k7m 3hf – a92 ", "K7M-3HF-A92"],
    ["k7m3hfa92", "K7M-3HF-A92"],
    ["vts-abcd1234ef", "VTS-ABCD1234EF"],
  ]) {
    expect(command.parse({ action: "lookup", code: input })).toEqual({
      action: "lookup",
      code,
    });
    for (const action of [
      "view",
      "move",
      "cancel",
      "options",
      "consent",
      "detail",
    ]) {
      expect(command.safeParse({ action, code }).success).toBe(false);
    }
  }
  for (const input of [
    { code: "" },
    { code: "VTS-M01" },
    { code: "0123456789" },
    { code: "A".repeat(65) },
    { code: "K7M-3HF-A92", id: crypto.randomUUID() },
    { mobile: "0900000000" },
    { code: "K7M-3HF-A92", token: "a".repeat(64) },
  ])
    expect(command.safeParse({ action: "lookup", ...input }).success).toBe(
      false,
    );
});
test("BR-06 / BR-07 · số tương đương, không quản lý bằng mã, số hoặc liên kết kèm ID", () => {
  expect(canonical("+84900000000")).toBe(canonical("0900000000"));
  for (const key of [
    { code: "VTS" },
    { mobile: "0900000000" },
    { token: "a".repeat(64), id: crypto.randomUUID() },
  ])
    expect(command.safeParse({ action: "view", ...key }).success).toBe(false);
});
test("Hai lần mở lịch đồng thời trong trình duyệt mới dùng chung một lần khởi tạo CSRF", async () => {
  const { request } = await import("../src/ui/api-calendar");
  let starts = 0;
  vi.stubGlobal("fetch", async (url: string) => {
    if (url === "/api/quan-tri") {
      starts++;
      return Response.json({ csrf: "test" });
    }
    return Response.json({ days: [] });
  });
  try {
    const data = { action: "slots" as const, service: crypto.randomUUID() };
    await Promise.all([request(data), request(data)]);
    expect(starts).toBe(1);
    await request(data);
    expect(starts).toBe(2);
  } finally {
    vi.unstubAllGlobals();
  }
});
