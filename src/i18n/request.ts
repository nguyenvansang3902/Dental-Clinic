import { getRequestConfig } from "next-intl/server";
import { headers } from "next/headers";
import { isLocale } from "./locales";
import original from "./original.json";

type ReviewedCopy = {
  status: "REVIEWED" | "DRAFT" | "OUTDATED";
  source: number;
  content: typeof original;
};
const translations: Record<string, ReviewedCopy | undefined> = {};
export default getRequestConfig(async () => {
  const selected = (await headers()).get("x-path-locale") || "vi";
  const locale = isLocale(selected) ? selected : "vi";
  const translated = translations[locale];
  const approved =
    translated?.status === "REVIEWED" && translated.source === original.version;
  return {
    locale,
    messages: approved ? translated.content : original,
    timeZone: "Asia/Ho_Chi_Minh",
  };
});
