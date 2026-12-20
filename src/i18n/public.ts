import { cache } from "react";
import { headers } from "next/headers";
import { bundledCopy, previewEnabled } from "./preview";
import { contentDb } from "../auth/db";
import {
  uiFields,
  catalogFields,
  template,
  validText,
  type Source,
} from "./entries";
import type { Published } from "../catalog/contracts";
import { local } from "../catalog/data";
import { dentistDisplay } from "./display";
import original from "./original.json";

const active = cache(async (locale: string, host?: string) => {
  const result = new Map<string, { source: string; text: string }>();
  if (!local() || (locale !== "en" && locale !== "zh")) return result;
  if (previewEnabled(host ?? (await headers()).get("host"))) {
    const authored = await contentDb().contentBlock.findMany({
      where: {
        page_key: "language",
        block_key: { startsWith: "ui." },
        translations: { some: { locale } },
      },
      select: { block_key: true },
    });
    const exclude = new Set(authored.map((block) => block.block_key));
    const copy = await bundledCopy(locale);
    uiFields(({ key, source }) => {
      const text = copy[key.slice(3)];
      if (text && !exclude.has(key)) result.set(key, { source, text });
      return source;
    });
  }
  const rows = await contentDb().translation.findMany({
    where: {
      locale,
      status: "REVIEWED",
      reviewer_id: { not: null },
      reviewed_utc: { not: null },
      block: { page_key: "language" },
    },
    select: {
      source_version: true,
      translated_text: true,
      block: { select: { block_key: true, vi_version: true, vi_source: true } },
    },
  });
  for (const { block, source_version, translated_text } of rows)
    if (source_version === block.vi_version)
      result.set(block.block_key, {
        source: block.vi_source,
        text: translated_text,
      });
  return result;
});
async function reader(locale: string, host?: string) {
  const entries = await active(locale, host);
  let missing = false,
    used = false;
  function resolve({ key, source }: Source) {
    const match = entries.get(key);
    if (match?.source === source) {
      const { pattern, fill } = template(source);
      if (validText(pattern, match.text)) {
        used = true;
        return dentistDisplay(fill(match.text), locale);
      }
    }
    missing = true;
    return dentistDisplay(source, locale);
  }
  return { resolve, flags: () => ({ missing, used }) };
}
export const guestCopy = cache(async (locale: string, host?: string) => {
  if (locale === "vi")
    return { messages: original, missing: false, used: false };
  const r = await reader(locale, host);
  const messages = uiFields(r.resolve);
  return { messages, ...r.flags() };
});
export async function localizeCatalog(data: Published, locale: string) {
  if (locale === "vi") return false;
  const r = await reader(locale);
  catalogFields(data, r.resolve);
  return r.flags().missing;
}
