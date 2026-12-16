import { describe, it, expect } from "vitest";
import {
  service,
  emptyDetails,
  price,
  fee,
  command,
  type Price,
} from "../src/catalog/contracts";
describe("Danh mục phòng khám", () => {
  const sample: Price = {
    name: "Gói",
    service: "97d82435-a2c6-413c-8854-d9dd97915b81",
    mode: "REQUEST",
    unit: "visit",
    date: "2026-12-17",
    low: 110000,
    high: null,
    kind: "FIXED",
    warranty: "",
    note: "",
  };
  it("VND nguyên và ngày hợp lệ, khoảng có đủ hai đầu", () => {
    expect(price.safeParse(sample).success).toBe(true);
    for (const extra of [
      { low: 1.5 },
      { low: 0 },
      { date: "2024-02-31" },
      { kind: "RANGE" },
      { kind: "RANGE", high: 40 },
      { high: 120000 },
      { mode: "FREE" },
    ])
      expect(price.safeParse({ ...sample, ...extra }).success).toBe(false);
    expect(fee({ ...sample, kind: "FROM" }, "Từ")).toBe("Từ 110.000 VND");
    expect(fee({ ...sample, high: 150000, kind: "RANGE" }, "")).toBe(
      "110.000 VND – 150.000 VND",
    );
  });
  it("Cấm đặt thẳng implant, chỉnh nha, phục hình lớn và không sửa dịch vụ nội bộ", () => {
    const s = {
      slug: "kham",
      name: "Khám",
      group: "Khám",
      booking: "DIRECT",
      chair: 15,
      cleanup: 10,
      assistant: false,
      both: true,
      visible: false,
      details: emptyDetails(),
    };
    expect(service.safeParse(s).success).toBe(true);
    for (const slug of [
      "lab-0",
      "implant",
      "chinh-nha",
      "su",
      "cau",
      "ham",
      "../test",
    ])
      expect(service.safeParse({ ...s, slug }).success).toBe(false);
    for (const name of [
      "Implant",
      "Niềng răng",
      "Cầu răng",
      "Hàm tháo lắp",
      "Phục hình lớn",
      "Chỉnh nha",
    ])
      expect(service.safeParse({ ...s, name }).success).toBe(false);
    expect(
      service.safeParse({ ...s, name: "Implant", booking: "CONSULT_ONLY" })
        .success,
    ).toBe(true);
  });
  it("Mỗi thao tác ghi chỉ nhận một dòng, đúng phiên bản, quyền lấy từ phiên", () => {
    const c = { action: "price", revision: 1, value: sample };
    expect(command.safeParse(c).success).toBe(true);
    for (const extra of [
      { revision: undefined },
      { role: "OWNER" },
      { value: [sample] },
    ])
      expect(command.safeParse({ ...c, ...extra }).success).toBe(false);
  });
});
