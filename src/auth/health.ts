import { lstatSync, readFileSync } from "node:fs";

export function backupState(status: string, stamp: number, now = Date.now()) {
  const day = new Date(now + 7 * 3600000).toISOString().slice(0, 10);
  if (status.startsWith(day + " ERROR ")) return "error";
  if (status !== day + " OK" || stamp > now || now - stamp > 90 * 60000)
    return "stale";
  return "verified";
}

export function localBackup(qa: boolean) {
  const file = qa
    ? "private/checks/backup-status.txt"
    : "private/backup-status.txt";
  try {
    const stat = lstatSync(file);
    if (!stat.isFile() || stat.size > 160)
      return { state: "error" as const, time: null };
    const state = backupState(readFileSync(file, "utf8").trim(), stat.mtimeMs);
    return { state, time: stat.mtime.toISOString() };
  } catch {
    return { state: "stale" as const, time: null };
  }
}
