import { z } from "zod";
export const sections = [
  "gioi-thieu",
  "dich-vu",
  "bang-gia",
  "bac-si",
  "kien-thuc",
  "tin-tuc",
  "lien-he",
  "chinh-sach",
  "dieu-khoan",
] as const;
export type Section = (typeof sections)[number];
export const areas = [
  ...sections,
  "guide",
  "visit",
  "faq",
  "featured",
  "estimate",
  "profile",
  "contact",
  "facilities",
] as const;
export type Area = (typeof areas)[number];
export const types = ["FIXED", "FROM", "RANGE"] as const;
export const units = ["tooth", "jaw", "visit", "course"] as const;
export const modes = ["PUBLIC", "REQUEST", "HIDDEN"] as const;
export const bookings = ["DIRECT", "CONSULT_ONLY", "OFFLINE"] as const;
export const detailKeys = [
  "audience",
  "benefit",
  "process",
  "duration",
  "visits",
  "care",
  "risk",
  "avoid",
] as const;
export const restricted = ["implant", "chinh-nha", "su", "cau", "ham"];
export const slug = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .refine((v) => !v.startsWith("lab-"));
const title = z.string().trim().min(1).max(140),
  revision = z.int().nonnegative(),
  id = z.uuid(),
  line = z.string().trim().max(1500);
const number = z.int().min(1).max(999999999999);
export const price = z
  .strictObject({
    id: id.optional(),
    service: id,
    name: title,
    unit: z.enum(units),
    mode: z.enum(modes),
    kind: z.enum(types),
    low: number,
    high: number.nullable(),
    date: z.iso.date().refine((v) => v >= "1900-01-01" && v < "9999-01-01"),
    note: line,
    warranty: z.string().trim().max(190),
  })
  .refine((p) =>
    p.kind === "RANGE" ? p.high !== null && p.high > p.low : p.high === null,
  );
export const service = z
  .strictObject({
    id: id.optional(),
    slug,
    name: title,
    group: title,
    chair: z.int().min(15).max(480),
    cleanup: z.int().min(0).max(120),
    booking: z.enum(bookings),
    assistant: z.boolean(),
    both: z.boolean(),
    visible: z.boolean(),
    details: z.record(z.enum(detailKeys), line),
  })
  .refine(
    (s) =>
      s.booking !== "DIRECT" ||
      (!restricted.includes(s.slug) &&
        !/implant|chỉnh nha|niềng răng|phục hình lớn|cầu răng|hàm tháo lắp|bọc (?:răng )?sứ|dán sứ/i.test(
          s.name + " " + s.group,
        )),
  );
export const categories = ["knowledge", "health", "offer"] as const;
export function postArea(category: string | undefined) {
  return category === "health" || category === "offer"
    ? "tin-tuc"
    : "kien-thuc";
}
export const article = z.strictObject({
  category: z.enum(categories).default("knowledge"),
  id: id.optional(),
  slug,
  title,
  by: title,
  body: z.string().trim().min(1).max(12000),
  visible: z.boolean(),
});
export const block = z.strictObject({
  page: z.enum(sections),
  key: slug,
  title,
  text: z.string().trim().min(1).max(10000),
  visible: z.boolean(),
});
export const maxPromotionMB = 120;
export const maxPromotionBytes = maxPromotionMB * 1024 * 1024;
export const promotionTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
] as const;
export type Promotion = {
  id: string;
  width: number;
  height: number;
  mime: "image/webp" | "video/mp4" | "video/webm";
  description: string;
  visible: boolean;
};
export const command = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("read") }),
  z.strictObject({
    action: z.literal("promotion"),
    revision,
    description: z.string().trim().min(1).max(220),
    file: z
      .file()
      .min(1)
      .max(maxPromotionBytes)
      .mime([...promotionTypes]),
  }),
  z.strictObject({
    action: z.literal("promoVisible"),
    revision,
    visible: z.boolean(),
  }),
  z.strictObject({ action: z.literal("price"), revision, value: price }),
  z.strictObject({ action: z.literal("undo"), revision, id }),
  z.strictObject({ action: z.literal("service"), revision, value: service }),
  z.strictObject({ action: z.literal("article"), revision, value: article }),
  z.strictObject({ action: z.literal("block"), revision, value: block }),
  z.strictObject({
    action: z.literal("show"),
    revision,
    area: z.enum(areas),
    visible: z.boolean(),
  }),
]);
export type Command = z.infer<typeof command>;
export type Price = z.infer<typeof price>;
export type Treatment = z.infer<typeof service>;
export type Article = z.infer<typeof article>;
export type Block = z.infer<typeof block>;
export type Visibility = {
  revision: number;
  hidden: Area[];
  promotion?: Promotion;
};
export type Desk = Visibility & {
  services: Treatment[];
  prices: Price[];
  articles: (Article & { own: boolean })[];
  blocks: Block[];
  changes: {
    id: string;
    at: string;
    who: string;
    before: Price | null;
    after: Price;
  }[];
};
export type Rate = Omit<
  Price,
  "low" | "high" | "note" | "warranty" | "kind" | "date"
> & { amount?: string; note?: string; warranty?: string; date?: string };
export type Published = {
  promotion?: Promotion | null;
  hidden: Area[];
  services: Treatment[];
  rates: Rate[];
  articles: (Article & { date: string })[];
  blocks: Block[];
};
export const amount = (v: number) =>
  new Intl.NumberFormat("vi-VN").format(v) + " VND";
export function fee(p: Price, from: string) {
  return (
    (p.kind === "FROM" ? from + " " : "") +
    amount(p.low) +
    (p.kind === "RANGE" && p.high ? " – " + amount(p.high) : "")
  );
}
export const emptyDetails = () =>
  Object.fromEntries(detailKeys.map((k) => [k, ""])) as Treatment["details"];
