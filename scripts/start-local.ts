import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { parseEnv as parse } from "node:util";

const origin = "http://127.0.0.1:3105";
const next = "node_modules/next/dist/bin/next";
const context = ["--context", "desktop-linux"];

function docker(args: string[], timeout: number) {
  const result = spawnSync("docker.exe", args, {
    timeout,
    windowsHide: true,
    stdio: "ignore",
  });
  if (result.error && "code" in result.error && result.error.code === "ENOENT")
    throw Error("Không tìm thấy Docker Desktop trên máy.");
  return result.status === 0;
}

export async function startServices(
  run = docker,
  sleep = (ms: number) => delay(ms),
) {
  const ready = () =>
    run([...context, "info", "--format", "{{.ServerVersion}}"], 5000);
  if (!ready()) {
    console.log(
      "      Đang bật Docker Desktop. Lần đầu sau khi mở máy có thể mất vài phút.",
    );
    run(["desktop", "start", "--detach"], 30000);
    const until = Date.now() + 180000;
    while (!ready()) {
      if (Date.now() >= until)
        throw Error(
          "Docker chưa sẵn sàng sau 3 phút. Kiểm tra Docker Desktop và WSL rồi thử lại.",
        );
      await sleep(2000);
    }
  }
  console.log("[2/3] Đang mở MySQL và hộp thư thử…");
  if (
    !run(
      [
        ...context,
        "compose",
        "-f",
        "compose.yaml",
        "-p",
        "vts-gd2",
        "up",
        "-d",
        "--no-recreate",
        "--wait",
        "--wait-timeout",
        "150",
        "mysql",
        "mailbox",
      ],
      180000,
    )
  )
    throw Error(
      "MySQL hoặc hộp thư thử chưa sẵn sàng. Kiểm tra Docker và các cổng 33169, 3108, 3109.",
    );
}

// The booking page reads MySQL on the server. Do not mistake another app for this one.
export async function probe() {
  try {
    const res = await fetch(origin + "/vi/dat-lich", {
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    const html = await res.text();
    return res.ok &&
      html.includes("Vươn Tầm Smile") &&
      html.includes("Bạn cần khám gì?")
      ? "ready"
      : "busy";
  } catch (e) {
    const cause = e instanceof Error ? e.cause : undefined;
    return cause instanceof Error &&
      "code" in cause &&
      cause.code === "ECONNREFUSED"
      ? "free"
      : "busy";
  }
}

async function startSite() {
  const state = await probe();
  if (state === "ready") return;
  if (state !== "free")
    throw Error(
      "Cổng 3105 đang được dùng nhưng trang đặt lịch chưa phản hồi đúng. Không dừng chương trình đang chạy.",
    );
  const child = spawn(
    process.execPath,
    [next, "dev", "--hostname", "127.0.0.1", "--port", "3105"],
    {
      detached: true,
      windowsHide: true,
      stdio: "ignore",
      env: {
        ...process.env,
        NODE_ENV: "development",
        VTS_ENV: "local",
        VTS_TEST: "0",
      },
    },
  );
  let failed = false;
  child.once("error", () => {
    failed = true;
  });
  child.unref();
  const until = Date.now() + 90000;
  while (Date.now() < until && !failed && child.exitCode === null) {
    await delay(700);
    if ((await probe()) === "ready") return;
  }
  throw Error(
    "Chưa mở được trang đặt lịch. Kiểm tra cấu hình dự án trong README.md rồi thử lại.",
  );
}

async function main() {
  console.log("\n  VƯƠN TẦM SMILE   ·   Khởi động trên máy này\n");
  if (!process.versions.node.startsWith("24."))
    throw Error("Cần Node.js 24 để chạy dự án.");
  if (
    ![
      ".env",
      "compose.yaml",
      "mysql-public.pem",
      next,
      "src/generated/prisma/client.ts",
    ].every((p) => existsSync(p))
  )
    throw Error(
      "Thiếu tệp cài đặt dự án. Xem hướng dẫn cài lần đầu trong README.md.",
    );
  if (parse(readFileSync(".env", "utf8")).VTS_ENV !== "local")
    throw Error("Start.cmd chỉ dùng cho bản chạy cục bộ.");
  // A named pipe is released by Windows even if the launcher is interrupted.
  const lock = createServer((socket) => socket.end());
  try {
    const acquired = await new Promise<boolean>((resolve, reject) => {
      lock.once("error", (e: NodeJS.ErrnoException) =>
        e.code === "EADDRINUSE" ? resolve(false) : reject(e),
      );
      lock.listen(String.raw`\\.\pipe\vts-local-start-3105`, () =>
        resolve(true),
      );
    });
    if (!acquired) {
      console.log(
        "Một cửa sổ khác đang mở dự án. Hãy chờ cửa sổ đó báo sẵn sàng.",
      );
      return;
    }
    console.log("[1/3] Đang kiểm tra Docker…");
    await startServices();
    console.log("[3/3] Đang kiểm tra website và kết nối dữ liệu…");
    await startSite();
    console.log(
      "\n  ĐÃ SẴN SÀNG\n\n  Trang chủ    " +
        origin +
        "/vi\n  Quản trị     " +
        origin +
        "/quan-tri\n\n  Cửa sổ này sẽ tự đóng. Website vẫn chạy nền.\n",
    );
  } finally {
    if (lock.listening) lock.close();
  }
  await delay(5000);
}

if (import.meta.main)
  main().catch((e: unknown) => {
    console.error(
      "\n" +
        (e instanceof Error && !("code" in e)
          ? e.message
          : "Không thể khởi động. Hãy kiểm tra đường dẫn và quyền chạy dự án."),
    );
    process.exitCode = 1;
  });
