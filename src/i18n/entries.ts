import original from "./original.json";
import type { Published, Desk } from "../catalog/contracts";
import { detailKeys } from "../catalog/contracts";
export type Target = "en" | "zh";
export const groups = [
  "common",
  "directory",
  "intro",
  "guide",
  "booking",
  "calendar",
  "lookup",
  "consult",
  "live",
  "service",
  "article",
  "rate",
  "block",
  "promotion",
] as const;
export type Group = (typeof groups)[number];
export type Row = {
  key: string;
  group: Group;
  label: string;
  source: string;
  pattern: string;
  version: number;
  status: "DRAFT" | "REVIEWED" | "OUTDATED";
  text: string;
  stamp: string;
  by: string;
  at: string;
};
export type Source = Pick<Row, "source" | "key" | "label" | "group">;
export function uiFields(visit: (entry: Source) => string) {
  const walk = (v: unknown, k: string): unknown => {
    if (typeof v === "string") {
      const first = k.split(".")[0];
      return visit({
        key: "ui." + k,
        group: groups.find((g) => g === first) ?? "common",
        label: "",
        source: v,
      });
    }
    if (Array.isArray(v)) return v.map((x, i) => walk(x, k + "." + i));
    if (v && typeof v === "object")
      return Object.fromEntries(
        Object.entries(v).map(([field, x]) => [
          field,
          walk(x, k ? k + "." + field : field),
        ]),
      );
    return v;
  };
  return walk(original, "") as typeof original;
}
// Visit only fields present in this projection. Amounts, units, dates and identifiers never go through translation.
export function catalogFields(
  data:
    | Published
    | Pick<Desk, "services" | "prices" | "articles" | "blocks" | "promotion">,
  visit: (entry: Source) => string,
) {
  function item(group: Group, id: string, label: string) {
    return (field: string, source: string) =>
      source
        ? visit({ key: [group, id, field].join("."), group, label, source })
        : source;
  }
  for (const s of data.services) {
    const tr = item("service", s.id!, s.name);
    s.name = tr("name", s.name);
    s.group = tr("group", s.group);
    for (const k of detailKeys) s.details[k] = tr(k, s.details[k]);
  }
  for (const p of "prices" in data ? data.prices : data.rates) {
    const tr = item("rate", p.id!, p.name);
    p.name = tr("name", p.name);
    if (p.note) p.note = tr("note", p.note);
    if (p.warranty) p.warranty = tr("warranty", p.warranty);
  }
  for (const p of data.articles) {
    const tr = item("article", p.id!, p.title);
    p.title = tr("title", p.title);
    p.body = tr("body", p.body);
    p.by = tr("by", p.by);
  }
  for (const b of data.blocks) {
    const tr = item("block", b.page + "." + b.key, b.title);
    b.title = tr("title", b.title);
    b.text = tr("text", b.text);
  }
  const ad = data.promotion;
  if (ad)
    ad.description = item(
      "promotion",
      ad.id,
      "",
    )("description", ad.description);
}
// Keep quantities and medical measurements bound to their source. Dynamic text is always rendered as plain text.
export function template(source: string) {
  const values: string[] = [];
  const pattern = source.replace(
    /\d+(?:[.,]\d+)*(?:\s?(?:mg|ml|mcg|µg|kg|mm|cm|g|%|VND|₫)(?!\p{L}))?/giu,
    (v) => "{num" + (values.push(v) - 1) + "}",
  );
  return {
    pattern,
    fill: (text: string) =>
      text.replace(/\{num(\d+)\}/g, (_, i) => values[Number(i)]),
  };
}
export function validText(pattern: string, text: string) {
  const vars = (v: string) =>
    v
      .match(/\{[a-zA-Z]\w*\}/g)
      ?.sort()
      .join("|");
  const plain = text.replace(/\{[a-zA-Z]\w*\}/g, "");
  return (
    !!text.trim() &&
    vars(text) === vars(pattern) &&
    !/[{}<>\p{N}\u0000]/u.test(plain)
  );
}
export function spreadsheet(rows: Row[], locale: Target) {
  const cell = (value: string) =>
    '"' +
    (/^[\s\uFEFF]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(value) ? "'" : "") +
    value.replaceAll('"', '""') +
    '"';
  return (
    "\ufeff" +
    [
      [
        "Khóa",
        "Nội dung",
        "Phiên bản",
        "Tiếng Việt",
        locale === "en" ? "English (US)" : "简体中文",
        "Trạng thái",
        "Người duyệt",
        "Thời điểm (UTC)",
      ],
      ...rows.map((r) => [
        r.key,
        r.label,
        String(r.version),
        r.source,
        r.text,
        r.status,
        r.by,
        r.at,
      ]),
    ]
      .map((row) => row.map(cell).join(","))
      .join("\r\n")
  );
}
