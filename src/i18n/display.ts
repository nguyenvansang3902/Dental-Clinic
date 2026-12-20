import { clock, dateKey } from "../booking/rules";

// Only apply to clinic copy and the dentist field, never to patient input.
export function dentistDisplay(value: string, locale: string) {
  return locale === "en" || locale === "zh"
    ? value.replace(
        /(?<!\p{L})Văn[ \u00a0]+Thành[ \u00a0]+Lâm(?!\p{L})/gu,
        "Van Thanh Lam",
      )
    : value;
}

// Calendar dates and hours remain in the clinic's time zone, even for US visitors.
export function displayDate(iso: string, locale: string, short = false) {
  const [year, month, day] = iso.split("-");
  if (locale === "en")
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: short ? undefined : "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso + "T00:00:00+07:00"));
  if (locale === "zh") return (short ? "" : year + "/") + month + "/" + day;
  return day + "/" + month + (short ? "" : "/" + year);
}
export function displayTime(at: number, locale: string) {
  if (locale !== "en") return clock(at);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "numeric",
    minute: "2-digit",
  }).format(at);
}
export const displayVisit = (at: number, locale: string) =>
  displayTime(at, locale) + " · " + displayDate(dateKey(at), locale);
