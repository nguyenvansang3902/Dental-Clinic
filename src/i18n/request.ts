import { getRequestConfig } from "next-intl/server";
import { headers } from "next/headers";
import { isLocale } from "./locales";
import { guestCopy } from "./public";
export default getRequestConfig(async () => {
  const selected = (await headers()).get("x-path-locale") || "vi";
  const locale = isLocale(selected) ? selected : "vi";
  return {
    locale,
    messages: (await guestCopy(locale)).messages,
    timeZone: "Asia/Ho_Chi_Minh",
  };
});
