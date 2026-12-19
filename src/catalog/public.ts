import { cache } from "react";
import { getTranslations, getLocale } from "next-intl/server";
import { published } from "./data";
import { localizeCatalog } from "../i18n/public";
export const directory = cache(async () => {
  const data = await published((await getTranslations("directory"))("from"));
  const missing = await localizeCatalog(data, await getLocale());
  return { ...data, missing };
});
