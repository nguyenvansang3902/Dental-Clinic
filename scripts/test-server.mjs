import { copyFileSync } from "node:fs";
import { spawn } from "node:child_process";
copyFileSync("tsconfig.json", "tsconfig.checks.json");
const p = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3107",
  ],
  {
    env: { ...process.env, VTS_TEST: "1" },
    stdio: "inherit",
    windowsHide: true,
  },
);
p.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
