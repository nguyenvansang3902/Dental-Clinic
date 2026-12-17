import { expect, it, vi } from "vitest";

it("Đặt lịch thay Prisma cũ sau khi cập nhật phân công, rồi dùng lại client mới", async () => {
  const disconnect = vi.fn(async () => {});
  const old = { serviceStaff: { fields: {} }, $disconnect: disconnect };
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VTS_ENV", "local");
  vi.stubEnv("VTS_TEST", "1");
  vi.stubEnv("CHECK_BOOKING_PASSWORD", "0".repeat(64));
  vi.stubGlobal("vtsBooking", old);
  vi.stubGlobal("vtsSchema", "before-assigned");
  try {
    vi.resetModules();
    const { calendarDb } = await import("../src/auth/db");
    const client = calendarDb();
    expect(client.serviceStaff.fields.assigned?.name).toBe("assigned");
    expect(disconnect).toHaveBeenCalledOnce();
    vi.resetModules();
    const reloaded = await import("../src/auth/db");
    expect(reloaded.calendarDb()).toBe(client);
    await client.$disconnect();
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
