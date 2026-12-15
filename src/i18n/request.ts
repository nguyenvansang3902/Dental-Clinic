import { getRequestConfig } from "next-intl/server";
import { headers } from "next/headers";
import { isLocale } from "./locales";
import { selectMessages, type ReviewedCopy } from "./content";
const translations: Record<string, ReviewedCopy | undefined> = {};
export default getRequestConfig(async () => {
  const selected = (await headers()).get("x-path-locale") || "vi";
  const locale = isLocale(selected) ? selected : "vi";
  return {
    locale,
    messages: selectMessages(translations[locale]),
    timeZone: "Asia/Ho_Chi_Minh",
  };
});
