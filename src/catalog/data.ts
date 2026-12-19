import { contentDb, type Tx } from "../auth/db";
import type { Actor } from "../booking/records";
import { dateKey, reject } from "../booking/rules";
import type { PriceItem } from "../generated/prisma/client";
import {
  emptyDetails,
  fee,
  sections,
  postArea,
  type Visibility,
  type Treatment,
  type Price,
  type Desk,
  type Article,
  type Block,
  type Published,
} from "./contracts";

export const local = () =>
  process.env.NODE_ENV !== "production" && process.env.VTS_ENV === "local";
export async function visibility(tx: Tx) {
  return (await tx.setting.findUniqueOrThrow({ where: { name: "catalog" } }))
    .value as unknown as Visibility;
}
export function readPrice(p: PriceItem): Price {
  return {
    id: p.id,
    service: p.service_id,
    name: p.name,
    unit: p.unit as Price["unit"],
    kind: p.price_type,
    mode: p.mode,
    low: Number(p.min_vnd),
    high: p.max_vnd === null ? null : Number(p.max_vnd),
    note: p.note ?? "",
    warranty: p.warranty ?? "",
    date: p.valid_from.toISOString().slice(0, 10),
  };
}
export async function treatments(tx: Tx, onlyVisible: boolean) {
  const rows = await tx.service.findMany({
    where: {
      NOT: { slug: { startsWith: "lab-" } },
      ...(onlyVisible ? { visible: true } : {}),
    },
    include: {
      content_blocks: {
        where: {
          page_key: "service",
          ...(onlyVisible ? { visible: true } : {}),
        },
      },
      service_staff: {
        where: { assigned: true, duty: "LEAD" },
        select: { staff: { select: { code: true } } },
      },
    },
    orderBy: [{ service_group: "asc" }, { name_vi: "asc" }],
  });
  return rows.map((s): Treatment => ({
    id: s.id,
    slug: s.slug,
    name: s.name_vi,
    group: s.service_group,
    chair: s.chair_minutes,
    cleanup: s.cleanup_minutes,
    assistant: s.needs_assistant,
    both: s.service_staff.some(
      (r) => r.staff.code === "LAB-B" || r.staff.code === "DEMO-B",
    ),
    booking: s.booking_mode,
    visible: s.visible,
    details: {
      ...emptyDetails(),
      ...Object.fromEntries(
        s.content_blocks.map((b) => [b.block_key.slice(37), b.vi_source]),
      ),
    },
  }));
}
export async function articles(tx: Tx, actor?: Actor) {
  const rows = await tx.post.findMany({
    where: actor
      ? actor.role === "OWNER"
        ? {}
        : { author_id: actor.id }
      : { visible: true, reviewed_utc: { not: null } },
    include: {
      content_blocks: {
        where: { page_key: "article", ...(!actor ? { visible: true } : {}) },
      },
    },
    orderBy: { reviewed_utc: "desc" },
  });
  return rows.map(
    (p) =>
      ({
        id: p.id,
        slug: p.slug,
        visible: p.visible,
        category: "knowledge",
        title: "",
        by: "",
        body: "",
        ...Object.fromEntries(
          p.content_blocks.map((b) => [b.block_key.slice(37), b.vi_source]),
        ),
        date: p.reviewed_utc ? dateKey(+p.reviewed_utc) : "",
        own: actor?.id === p.author_id,
      }) satisfies Article & { date: string; own: boolean },
  );
}
export async function blocks(tx: Tx, publicOnly: boolean) {
  const rows = await tx.contentBlock.findMany({
    where: {
      page_key: { in: [...sections] },
      ...(publicOnly ? { visible: true } : {}),
    },
    orderBy: { block_key: "asc" },
  });
  return rows.map((r): Block => ({
    key: r.block_key,
    page: r.page_key as Block["page"],
    visible: r.visible,
    ...JSON.parse(r.vi_source),
  }));
}
export async function management(tx: Tx, actor: Actor): Promise<Desk> {
  const state = await visibility(tx),
    posts = await articles(tx, actor);
  if (actor.role !== "OWNER")
    return {
      revision: state.revision,
      hidden: [],
      articles: posts,
      blocks: [],
      services: [],
      prices: [],
      changes: [],
    };
  const history = await tx.priceHistory.findMany({
    include: { actor: { select: { handle: true } } },
    orderBy: { created_utc: "desc" },
  });
  return {
    ...state,
    articles: posts,
    services: await treatments(tx, false),
    prices: (await tx.priceItem.findMany({ orderBy: { name: "asc" } })).map(
      readPrice,
    ),
    blocks: await blocks(tx, false),
    changes: history.map((h) => ({
      id: h.id,
      at: h.created_utc.toISOString(),
      who: h.actor.handle,
      before: h.before_value as Price | null,
      after: h.after_value as Price,
    })),
  };
}
// Only this projection can reach public pages. REQUEST drops amounts and all free text except the label.
export async function published(from: string): Promise<Published> {
  if (!local())
    return { hidden: [], articles: [], services: [], rates: [], blocks: [] };
  return contentDb().$transaction(
    async (tx) => {
      const { hidden, promotion } = await visibility(tx);
      const services = hidden.includes("dich-vu")
        ? []
        : await treatments(tx, true);
      const prices =
        hidden.includes("bang-gia") || !services.length
          ? []
          : await tx.priceItem.findMany({
              where: {
                service_id: { in: services.map((s) => s.id!) },
                mode: { not: "HIDDEN" },
                valid_from: { lte: new Date(dateKey(Date.now())) },
              },
              orderBy: { name: "asc" },
            });
      const rates = prices.map(readPrice).map((p) => ({
        id: p.id,
        name: p.name,
        service: p.service,
        mode: p.mode,
        unit: p.unit,
        ...(p.mode === "PUBLIC"
          ? {
              amount: fee(p, from),
              warranty: p.warranty,
              note: p.note,
              date: p.date,
            }
          : {}),
      }));
      return {
        hidden,
        promotion:
          hidden.includes("bang-gia") || promotion?.visible === false
            ? null
            : promotion,
        services,
        rates,
        articles: (await articles(tx)).filter(
          (p) => !hidden.includes(postArea(p.category)),
        ),
        blocks: (await blocks(tx, true)).filter(
          (b) => !hidden.includes(b.page),
        ),
      };
    },
    { isolationLevel: "RepeatableRead" },
  );
}
export async function allowBooking(tx: Tx, slug: string) {
  if (
    !slug.startsWith("lab-") &&
    (await visibility(tx)).hidden.includes("dich-vu")
  )
    reject("gone");
}

export async function addressAvailable(
  area: string,
  parts: string[],
  selected: string | null,
) {
  const booking = area === "dat-lich" && selected !== null;
  const section = sections.find((k) => k === (booking ? "dich-vu" : area));
  if (!section) return true;
  if (parts.length > 1) return false;
  const slug = booking ? selected : parts[0];
  if (!local()) return !slug;
  const db = contentDb();
  if ((await visibility(db)).hidden.includes(section)) return false;
  if (!slug) return true;
  if (!/^[a-z0-9-]{1,80}$/.test(slug) || slug.startsWith("lab-")) return false;
  if (section === "dich-vu")
    return !!(await db.service.findFirst({
      where: {
        slug,
        visible: true,
        ...(booking ? { booking_mode: { not: "OFFLINE" as const } } : {}),
      },
      select: { id: true },
    }));
  if (section === "kien-thuc" || section === "tin-tuc") {
    const row = await db.post.findFirst({
      where: { slug, visible: true, reviewed_utc: { not: null } },
      select: {
        content_blocks: {
          where: {
            page_key: "article",
            visible: true,
            block_key: { endsWith: "-category" },
          },
          select: { vi_source: true },
        },
      },
    });
    return !!row && postArea(row.content_blocks[0]?.vi_source) === section;
  }
  return false;
}
