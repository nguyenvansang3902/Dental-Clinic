import { when } from "./rules";
import type { AppointmentStatus } from "../generated/prisma/client";
import original from "../i18n/original.json";
import { labels, type Locale } from "../i18n/locales";
export function notice(
  l: Locale,
  s: AppointmentStatus,
  start: number,
  link: string,
) {
  return [
    l === "vi" ? "" : labels[l].notice,
    original.brand + " · " + original.calendar[s],
    when(start),
    original.booking.keep,
    link,
  ]
    .filter(Boolean)
    .join("\n");
}
