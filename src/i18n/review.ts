import terms from "./terms.json";
import { createHash } from "node:crypto";
import { z } from "zod";
import { contentDb, type Tx } from "../auth/db";
import type { Actor } from "../booking/records";
import { reject } from "../booking/rules";
import {
  treatments,
  articles,
  blocks,
  readPrice,
  visibility,
} from "../catalog/data";
import {
  uiFields,
  catalogFields,
  template,
  validText,
  type Row,
  type Source,
  type Target,
  spreadsheet,
} from "./entries";
import en from "./draft-en.json";
import zh from "./draft-zh.json";
import original from "./original.json";
const drafts: Record<Target, Record<string, string>> = { en, zh };
const vocabulary = new Map<string, Record<Target, string>>(
  Object.entries(terms),
);
const page_key = "language";
const locale = z.enum(["en", "zh"]);
export const operation = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("list"), locale }),
  z.strictObject({
    action: z.literal("export"),
    locale,
    password: z.string().min(12).max(128),
    code: z.string().regex(/^\d{6}$/),
  }),
  z.strictObject({
    action: z.enum(["save", "review"]),
    locale,
    key: z.string().min(1).max(220),
    stamp: z.string().length(64),
    text: z.string().trim().min(1).max(15000),
  }),
]);
async function sources(tx: Tx) {
  const items = new Map<string, Source>();
  function collect(s: Source) {
    items.set(s.key, s);
    return s.source;
  }
  uiFields(collect);
  catalogFields(
    {
      services: await treatments(tx, false),
      articles: await articles(tx, { id: "", role: "OWNER" }),
      blocks: await blocks(tx, false),
      prices: (await tx.priceItem.findMany()).map(readPrice),
      promotion: (await visibility(tx)).promotion,
    },
    collect,
  );
  return items;
}
// The same lock guards edits to Vietnamese and translations, including reverts.
export async function refreshSources(tx: Tx, items?: Map<string, Source>) {
  const existing = await tx.contentBlock.findMany({
    where: { page_key },
    select: { id: true, block_key: true, vi_source: true },
  });
  if (!existing.length) return;
  const current = items ?? (await sources(tx));
  for (const block of existing) {
    const text = current.get(block.block_key)?.source ?? "";
    if (block.vi_source === text) continue;
    await tx.translation.updateMany({
      where: { block_id: block.id },
      data: { status: "OUTDATED" },
    });
    await tx.contentBlock.update({
      where: { id: block.id },
      data: { vi_source: text, vi_version: { increment: 1 } },
    });
  }
}
export async function review(x: z.infer<typeof operation>, actor: Actor) {
  if (actor.role !== "OWNER") reject();
  const { locale } = x;
  return contentDb().$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT id FROM settings WHERE name='catalog' FOR UPDATE`;
      const items = await sources(tx);
      await refreshSources(tx, items);
      const records = await tx.contentBlock.findMany({
        where: { page_key },
        include: {
          translations: {
            where: { locale },
            orderBy: { source_version: "desc" },
            take: 1,
            include: { reviewer: { select: { handle: true } } },
          },
        },
      });
      const index = new Map(records.map((r) => [r.block_key, r]));
      function make(s: Source): Row {
        const block = index.get(s.key),
          stored = block?.translations[0];
        const version =
          block?.vi_version ?? (s.key.startsWith("ui.") ? original.version : 1);
        const status = stored
          ? stored.source_version === version
            ? stored.status
            : "OUTDATED"
          : "DRAFT";
        const text =
          stored?.translated_text ??
          (s.key.startsWith("ui.")
            ? (drafts[locale][s.key.slice(3)] ?? "")
            : (vocabulary.get(s.source)?.[locale] ?? ""));
        const at = stored?.reviewed_utc?.toISOString() ?? "";
        const stamp = createHash("sha256")
          .update(
            JSON.stringify([
              locale,
              s.key,
              s.source,
              version,
              text,
              status,
              at,
            ]),
          )
          .digest("hex");
        return {
          ...s,
          stamp,
          version,
          pattern: template(s.source).pattern,
          status,
          text,
          by: stored?.reviewer?.handle ?? "",
          at,
        };
      }
      const audit = async (id: string) => {
        await tx.auditLog.createMany({
          data: [
            {
              actor_id: actor.id,
              action: "TRANSLATION_" + x.action.toUpperCase(),
              resource_type: "translation",
              resource_id: id,
            },
          ],
        });
      };
      if (x.action === "list" || x.action === "export") {
        const rows = Array.from(items.values(), make);
        if (x.action === "list") return { rows };
        await audit(locale);
        return { csv: spreadsheet(rows, locale) };
      }
      const source = items.get(x.key);
      if (!source) reject("stale");
      const row = make(source);
      if (row.stamp !== x.stamp) reject("stale");
      if (!validText(row.pattern, x.text)) reject("invalid");
      const block =
        index.get(x.key) ??
        (await tx.contentBlock.create({
          data: {
            page_key,
            block_key: x.key,
            vi_source: source.source,
            vi_version: row.version,
            visible: false,
          },
        }));
      const ids = { block_id: block.id, locale, source_version: row.version };
      const approved = x.action === "review";
      const data = {
        translated_text: x.text,
        status: approved ? ("REVIEWED" as const) : ("DRAFT" as const),
        reviewed_utc: approved ? new Date() : null,
        reviewer_id: approved ? actor.id : null,
      };
      const entry = await tx.translation.upsert({
        where: { block_id_locale_source_version: ids },
        create: { ...ids, ...data },
        update: data,
        include: { reviewer: { select: { handle: true } } },
      });
      await audit(entry.id);
      index.set(x.key, { ...block, translations: [entry] });
      return { row: make(source) };
    },
    { isolationLevel: "ReadCommitted", timeout: 15000 },
  );
}
