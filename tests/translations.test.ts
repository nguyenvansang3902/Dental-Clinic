import { expect, test, vi } from "vitest";
import { previewEnabled } from "../src/i18n/preview";
import {
  uiFields,
  template,
  validText,
  spreadsheet,
  type Row,
} from "../src/i18n/entries";
import en from "../src/i18n/draft-en.json";
import zh from "../src/i18n/draft-zh.json";
import original from "../src/i18n/original.json";
import { dentistDisplay, displayVisit } from "../src/i18n/display";

test("GĐ7 • tên bác sĩ và lịch qua nửa đêm theo giờ phòng khám", () => {
  const instant = Date.UTC(2026, 11, 31, 17, 15);
  expect(displayVisit(instant, "vi")).toBe("00:15 · 01/01/2027");
  expect(displayVisit(instant, "en")).toBe("12:15 AM · Jan 1, 2027");
  expect(displayVisit(instant, "zh")).toBe("00:15 · 2027/01/01");
  expect(dentistDisplay(original.doctor, "vi")).toBe("Văn Thành Lâm");
  for (const lang of ["en", "zh"]) {
    expect(dentistDisplay("Văn\u00a0Thành\u00a0Lâm", lang)).toBe(
      "Van Thanh Lam",
    );
    expect(dentistDisplay("Văn Thành Lâm tại Vươn Tầm Smile", lang)).toBe(
      "Van Thanh Lam tại Vươn Tầm Smile",
    );
  }
});

test("GĐ7 • mọi chuỗi, kể cả mảng và biến định dạng đều có bản nháp ở cả hai ngôn ngữ", () => {
  const keys: string[] = [];
  expect(
    uiFields(({ source, key }) => {
      const name = key.slice(3);
      keys.push(name);
      for (const draft of [en, zh]) {
        const text = (draft as Record<string, string>)[name];
        expect(text, name).toBeTruthy();
        expect(validText(template(source).pattern, text), name).toBe(true);
      }
      return source;
    }),
  ).toEqual(original);
  for (const draft of [en, zh])
    expect(Object.keys(draft).sort()).toEqual(keys.sort());
});
test("Giữ nguyên số liệu và biến nguồn", () => {
  const { pattern, fill } = template("Ngày {date}, 25 mg, 2 lần");
  expect(pattern).toBe("Ngày {date}, {num0}, {num1} lần");
  expect(fill("{num1} times, {num0} on {date}")).toBe(
    "2 times, 25 mg on {date}",
  );
  for (const bad of [
    "{date}",
    "{date}{num0}{num1}1",
    "{date}{num0}{num1}{other}",
    "{date}{num0}{num1}<b>",
  ])
    expect(validText(pattern, bad)).toBe(false);
});
test("CSV cách ly công thức, dấu ngoặc kép và xuống dòng", () => {
  for (const s of ["=SUM(A1)", "+2", " -5", "@name", "\t=1", "\n+5", "＝5"]) {
    const csv = spreadsheet(
      [
        {
          key: "a",
          label: "",
          source: s,
          text: 'x",\ny',
          version: 1,
          status: "DRAFT",
          by: "",
          at: "",
        } as Row,
      ],
      "en",
    );
    expect(csv).toContain("\"'" + s + '"');
    expect(csv).toContain('"x"",\ny"');
  }
});

test("Bản xem trước chỉ bật cho máy phát triển đã chọn, đúng cổng và môi trường", () => {
  try {
    const host = "127.0.0.1:3105";
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VTS_ENV", "local");
    vi.stubEnv("VTS_TEST", undefined);
    vi.stubEnv("VTS_UI_PREVIEW", undefined);
    expect(previewEnabled(host)).toBe(false);
    vi.stubEnv("VTS_UI_PREVIEW", "1");
    expect(previewEnabled(host)).toBe(true);
    expect(previewEnabled("localhost:3105")).toBe(true);
    for (const other of [null, "127.0.0.1:3107", "example.org:3105"]) {
      expect(previewEnabled(other)).toBe(false);
    }
    vi.stubEnv("VTS_TEST", "1");
    expect(previewEnabled(host)).toBe(false);
    vi.stubEnv("VTS_TEST", undefined);
    vi.stubEnv("NODE_ENV", "production");
    expect(previewEnabled(host)).toBe(false);
  } finally {
    vi.unstubAllEnvs();
  }
});
