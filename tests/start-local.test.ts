import { afterEach, expect, test, vi } from "vitest";
import { probe, startServices, stopServices } from "../scripts/start-local";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
test("Start.cmd --stop · chỉ dừng đúng hai dịch vụ, kể cả khi bấm lại", () => {
  const run = vi
    .fn<(args: string[], timeout: number) => boolean>()
    .mockReturnValue(true);
  stopServices(run);
  stopServices(run);
  const stop = [
    "--context",
    "desktop-linux",
    "compose",
    "-f",
    "compose.yaml",
    "-p",
    "vts-gd2",
    "stop",
    "--timeout",
    "30",
    "mysql",
    "mailbox",
  ];
  expect(
    run.mock.calls
      .map(([args]) => args)
      .filter((args) => !args.includes("info")),
  ).toEqual([stop, stop]);
});
test("Start.cmd --stop · bỏ qua Docker đã tắt, báo lỗi nếu chưa xác minh hoặc dừng không thành công", () => {
  const run = vi.fn(() => false);
  expect(() => stopServices(run, () => true)).not.toThrow();
  expect(run).toHaveBeenCalledTimes(1);
  expect(() => stopServices(run, () => false)).toThrow("Docker");
  expect(() => stopServices((args) => args.includes("info"))).toThrow("MySQL");
});
test("Start.cmd · chờ Docker khởi động rồi mới mở MySQL và hộp thư thử", async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  let checks = 0;
  const run = vi.fn((args: string[]) =>
    args.includes("info") ? ++checks === 3 : true,
  );
  const sleep = vi.fn(async () => {});
  await startServices(run, sleep);
  const calls = run.mock.calls.map(([args]) => args);
  expect(calls[1]).toEqual(["desktop", "start", "--detach"]);
  expect(sleep).toHaveBeenCalledOnce();
  expect(calls.map((a) => a.includes("compose"))).toEqual([
    false,
    false,
    false,
    false,
    true,
  ]);
  expect(calls.at(-1)).toEqual(
    expect.arrayContaining([
      "desktop-linux",
      "vts-gd2",
      "--no-recreate",
      "--wait",
      "mysql",
      "mailbox",
    ]),
  );
});
test("Start.cmd · giữ Docker đang chạy và dừng nếu dịch vụ chưa sẵn sàng", async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  const run = vi.fn((args: string[]) => !args.includes("compose"));
  await expect(startServices(run)).rejects.toThrow("MySQL");
  expect(run.mock.calls.flat(2)).not.toContain("desktop");
});
test("Start.cmd · phân biệt cổng trống, trang khác và đúng website", async () => {
  const refusal = Object.assign(new Error(), { code: "ECONNREFUSED" });
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockRejectedValueOnce(new Error("fetch", { cause: refusal }))
      .mockResolvedValueOnce(new Response("Trang khác"))
      .mockResolvedValueOnce(new Response("Vươn Tầm Smile · Bạn cần khám gì?")),
  );
  expect(await probe()).toBe("free");
  expect(await probe()).toBe("busy");
  expect(await probe()).toBe("ready");
});
