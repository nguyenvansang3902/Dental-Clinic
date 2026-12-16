import { cache } from "react";
import { getTranslations } from "next-intl/server";
import { published } from "./data";
export const directory = cache(async () =>
  published((await getTranslations("directory"))("from")),
);
