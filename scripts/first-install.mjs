// Check the local Windows installation before npm ci, MySQL or any seed runs.
import { existsSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

function docker(args) {
  const result = spawnSync(
    "docker.exe",
    ["--context", "desktop-linux", ...args],
    {
      encoding: "utf8",
      windowsHide: true,
      timeout: 20000,
    },
  );
  if (result.status !== 0)
    throw Error(
      "Mở Docker Desktop với Linux containers, chờ sẵn sàng rồi thử lại.",
    );
  return result.stdout.trim();
}

async function checkPort(port) {
  const socket = createServer();
  await new Promise((resolve, reject) => {
    socket.once("error", () =>
      reject(
        Error(
          "Cổng " +
            port +
            " đang bận. Hãy kiểm tra ứng dụng đang dùng cổng này.",
        ),
      ),
    );
    socket.listen(port, "127.0.0.1", () => socket.close(resolve));
  });
}

async function check() {
  if (process.platform !== "win32" || !process.versions.node.startsWith("24."))
    throw Error("Cần Windows và Node.js 24.");
  if (
    [
      ".env",
      ".env.local",
      ".env.development.local",
      ".env.development",
      "mysql-public.pem",
      "private",
      "backups",
    ].some((p) => existsSync(p))
  )
    throw Error(
      "Thư mục đã có cấu hình hoặc dữ liệu. Giữ nguyên các tệp. Dùng Start.cmd nếu đã cài xong. Nếu cài dở, xem VAN-HANH.md.",
    );
  if (existsSync("node_modules"))
    throw Error(
      "Đã có thư viện trong thư mục này. Kiểm tra bước cài dở trong VAN-HANH.md.",
    );
  if (
    process.env.NODE_ENV === "production" ||
    Object.keys(process.env).some((k) =>
      /^(?:MYSQL_|VTS_|COMPOSE_|DATABASE_URL$|MIGRATION_URL$|MIGRATE_PASSWORD$|DOCKER_HOST$|DOCKER_CONTEXT$)/i.test(
        k,
      ),
    )
  )
    throw Error(
      "Phát hiện cấu hình môi trường có sẵn. Mở lại từ File Explorer trên máy phát triển sạch.",
    );
  const home = process.env.LOCALAPPDATA;
  if (
    !home ||
    existsSync(join(home, "VTS-Keyring")) ||
    existsSync(join(home, "VuonTamSmile", "replica"))
  )
    throw Error(
      "Cần kiểm tra nơi lưu khóa và bản sao cũ trước khi cài. Không xóa khóa.",
    );
  const project = "vts-gd2";
  if (
    docker([
      "ps",
      "-aq",
      "--filter",
      "label=com.docker.compose.project=" + project,
    ]) ||
    docker(["volume", "ls", "-q"])
      .split(/\r?\n/)
      .includes(project + "_vts-data")
  )
    throw Error(
      "Đã tìm thấy môi trường MySQL cũ. Không cài đè. Kiểm tra lại vị trí dự án.",
    );
  for (const port of [3105, 3108, 3109, 33169]) await checkPort(port);
}

try {
  if (process.argv[2] === "--preview") {
    writeFileSync(".env.development.local", "VTS_UI_PREVIEW=1\n", {
      flag: "wx",
    });
  } else await check();
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
