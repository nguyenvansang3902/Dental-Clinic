import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { keyring } from "./archive.mjs";
import { parseEnv as parse } from "node:util";

const origin = "http://127.0.0.1:3105";
const next = "node_modules/next/dist/bin/next";
const context = ["--context", "desktop-linux"];
const compose = [...context, "compose", "-f", "compose.yaml", "-p", "vts-gd2"];
const services = ["mysql", "mailbox"];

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
        ...compose,
        "up",
        "-d",
        "--no-recreate",
        "--wait",
        "--wait-timeout",
        "150",
        ...services,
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

// Next dev owns a separate HTTP worker. Its CLI exits when that worker exits.
// Keep a handle open while checking its full script path, never kill by port alone.
export function stopSite() {
  const script = String.raw`
    $ErrorActionPreference = 'Stop'
    $binding = Get-NetTCPConnection -State Listen | Where-Object {
      $_.LocalPort -eq 3105 -and $_.LocalAddress -eq '127.0.0.1'
    }
    if (!$binding) { exit 0 }
    $worker = Get-Process -Id $binding.OwningProcess -ErrorAction SilentlyContinue
    if (!$worker) { exit 0 }
    $null = $worker.Handle
    $info = Get-CimInstance Win32_Process -Filter "ProcessId = $($worker.Id)"
    if ($worker.HasExited) { exit 0 }
    $expected = Join-Path (Get-Location).Path 'node_modules\next\dist\server\lib\start-server.js'
    $pattern = '^\s*(?:"[^"]+"|\S+)\s+"?' + [regex]::Escape($expected) + '"?\s*$'
    if ($info.Name -ne 'node.exe' -or $info.CommandLine -notmatch $pattern) { exit 10 }
    Stop-Process -InputObject $worker -ErrorAction Stop
    if (!$worker.WaitForExit(10000)) { exit 11 }
    $stillOpen = Get-NetTCPConnection -State Listen | Where-Object {
      $_.LocalPort -eq 3105 -and $_.LocalAddress -eq '127.0.0.1'
    }
    if ($stillOpen) { exit 11 }
    exit 0
  `;
  const shell = join(
    process.env.SystemRoot ?? "C:\\Windows",
    "System32",
    "WindowsPowerShell",
    "v1.0",
    "powershell.exe",
  );
  const result = spawnSync(
    shell,
    ["-NoProfile", "-NonInteractive", "-Command", script],
    {
      windowsHide: true,
      stdio: "ignore",
      timeout: 30000,
    },
  );
  if (result.status === 10) {
    console.log(
      "      Cổng 3105 thuộc chương trình khác. Đã giữ nguyên chương trình đó.",
    );
    return;
  }
  if (result.status !== 0)
    throw Error("Chưa xác minh được website đã dừng. Hãy kiểm tra cổng 3105.");
}

function dockerStopped() {
  const state = spawnSync(
    "docker.exe",
    ["desktop", "status", "--format", "json"],
    {
      windowsHide: true,
      encoding: "utf8",
      timeout: 10000,
    },
  );
  return state.status === 0 && JSON.parse(state.stdout).Status === "stopped";
}

export function stopServices(run = docker, stopped = dockerStopped) {
  if (!run([...context, "info", "--format", "{{.ServerVersion}}"], 5000)) {
    if (stopped()) return;
    throw Error(
      "Chưa kết nối được với Docker để kiểm tra trạng thái hai dịch vụ.",
    );
  }
  if (!run([...compose, "stop", "--timeout", "30", ...services], 90000)) {
    throw Error(
      "Chưa dừng được MySQL và hộp thư thử. Hãy kiểm tra Docker Desktop.",
    );
  }
}

function stopLocal() {
  console.log("[1/2] Đang dừng website…");
  stopSite();
  console.log("[2/2] Đang dừng MySQL và hộp thư thử…");
  stopServices();
  console.log(
    "\n  ĐÃ DỪNG DỰ ÁN\n  Mở lại bằng Start.cmd. Cửa sổ này sẽ tự đóng.\n",
  );
}

async function main() {
  const stopping = process.argv[2] === "--stop";
  console.log(
    "\n  VƯƠN TẦM SMILE   ·   " +
      (stopping ? "Dừng dự án" : "Khởi động trên máy này") +
      "\n",
  );
  if (!process.versions.node.startsWith("24."))
    throw Error("Cần Node.js 24 để chạy dự án.");
  if (
    !stopping &&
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
  if (!stopping && parse(readFileSync(".env", "utf8")).VTS_ENV !== "local")
    throw Error("Start.cmd chỉ dùng cho bản chạy cục bộ.");
  // A named pipe is released by Windows even if the launcher is interrupted.
  const lock = createServer((socket) => socket.end());
  try {
    const acquire = () =>
      new Promise<boolean>((resolve, reject) => {
        function onError(e: NodeJS.ErrnoException) {
          lock.off("listening", onReady);
          if (e.code === "EADDRINUSE") resolve(false);
          else reject(e);
        }
        function onReady() {
          lock.off("error", onError);
          resolve(true);
        }
        lock.once("error", onError);
        lock.listen(String.raw`\\.\pipe\vts-local-start-3105`, onReady);
      });
    if (!(await acquire())) {
      console.log("Đang chờ cửa sổ khác hoàn tất thao tác…");
      const until = Date.now() + 480000;
      do {
        if (Date.now() > until)
          throw Error("Dự án vẫn đang bận. Hãy thử lại sau.");
        await delay(1000);
      } while (!(await acquire()));
    }
    if (stopping) {
      stopLocal();
      return;
    }
    try {
      const settings = parse(readFileSync(".env", "utf8"));
      // Never replace a lost/mismatched keyring for an existing archive.
      const first =
        !existsSync("backups") &&
        !existsSync(join(process.env.LOCALAPPDATA!, "VuonTamSmile", "replica"));
      keyring("demo", settings, first);
    } catch {
      throw Error(
        "Không xác minh được khóa sao lưu với tài khoản Windows này. Giữ nguyên .env và xem docs/SU_CO.md.",
      );
    }
    console.log("[1/3] Đang kiểm tra Docker…");
    await startServices();
    console.log("[3/3] Đang kiểm tra website và kết nối dữ liệu…");
    await startSite();
    // The watcher owns a single project lock and exits when the site stops.
    const backup = spawn(process.execPath, ["scripts/backup.mjs", "watch"], {
      windowsHide: true,
      detached: true,
      stdio: "ignore",
    });
    backup.once("error", () =>
      console.error("Không mở được tiến trình sao lưu."),
    );
    backup.unref();
    console.log(
      "\n  ĐÃ SẴN SÀNG\n\n  Trang chủ    " +
        origin +
        "/vi\n  Quản trị     " +
        origin +
        "/quan-tri\n\n  Cửa sổ này sẽ tự đóng. Website vẫn chạy nền.\n",
    );
  } finally {
    if (lock.listening) lock.close();
    if (stopping) await delay(3000);
  }
  await delay(5000);
}

if (import.meta.main)
  main().catch((e: unknown) => {
    console.error(
      "\n" +
        (e instanceof Error && !("code" in e)
          ? e.message
          : "Không thể hoàn tất thao tác. Hãy kiểm tra đường dẫn và quyền chạy dự án."),
    );
    process.exitCode = 1;
  });
