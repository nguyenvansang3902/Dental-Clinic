import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:3106";
const cli = process.argv[2];
assert.ok(cli, "Pass the path to lighthouse/cli/index.js");
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3106"],
  {
    windowsHide: true,
    env: { ...process.env, NODE_ENV: "production" },
    stdio: "inherit",
  },
);
try {
  for (let i = 0; i < 60; i++) {
    await wait(300);
    assert.equal(server.exitCode, null);
    if (
      await fetch(base + "/vi").then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
  }
  mkdirSync("private/metrics", { recursive: true });
  for (const path of ["/vi", "/vi/dat-lich", "/vi/bang-gia"]) {
    const report =
      "private/metrics/" + path.slice(1).replace("/", "-") + ".json";
    const r = spawnSync(
      process.execPath,
      [
        cli,
        base + path,
        "--only-categories=performance,accessibility,seo",
        "--output=json",
        "--output-path=" + report,
        "--quiet",
        "--chrome-flags=--headless --disable-extensions --disable-background-networking --no-first-run",
      ],
      { windowsHide: true, timeout: 180000, stdio: "inherit" },
    );
    assert.equal(r.status, 0);
    const data = JSON.parse(readFileSync(report, "utf8"));
    assert.equal(data.runtimeError, undefined);
    console.log(path, data.lighthouseVersion, data.configSettings.formFactor);
    for (const [k, v] of Object.entries(data.categories)) {
      const misses = v.auditRefs
        .filter((a) => a.weight > 0 && data.audits[a.id].score === 0)
        .map((a) => a.id);
      console.log(k, Math.round(v.score * 100), misses);
    }
    console.log(
      "LCP ms",
      Math.round(data.audits["largest-contentful-paint"].numericValue),
      "CLS",
      data.audits["cumulative-layout-shift"].numericValue,
    );
  }
} finally {
  if (server.exitCode === null) {
    const done = once(server, "exit");
    server.kill();
    await done;
  }
}
