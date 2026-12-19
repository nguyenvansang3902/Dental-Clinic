import { refreshSources } from "../i18n/review";
import { randomUUID } from "node:crypto";
import { contentDb, type Tx } from "../auth/db";
import { permits } from "../auth/policy";
import { reject } from "../booking/rules";
import type { Actor } from "../booking/records";
import { Prisma } from "../generated/prisma/client";
import {
  price,
  detailKeys,
  type Command,
  type Price,
  type Treatment,
  type Article,
} from "./contracts";
import { preparePromotion, storePromotion } from "./promotion";
import { management, visibility, readPrice } from "./data";

async function content(
  tx: Tx,
  page: string,
  key: string,
  text: string,
  visible: boolean,
  parent?: { service_id: string } | { post_id: string },
) {
  const where = { page_key_block_key: { page_key: page, block_key: key } };
  const row = await tx.contentBlock.findUnique({ where });
  if (!row) {
    await tx.contentBlock.create({
      data: {
        page_key: page,
        block_key: key,
        vi_source: text,
        visible,
        ...parent,
      },
    });
    return;
  }
  const changed = row.vi_source !== text;
  if (changed)
    await tx.translation.updateMany({
      where: { block_id: row.id },
      data: { status: "OUTDATED" },
    });
  await tx.contentBlock.update({
    where,
    data: {
      vi_source: text,
      visible,
      ...(changed ? { vi_version: { increment: 1 } } : {}),
    },
  });
}
async function saveService(tx: Tx, s: Treatment) {
  const id = s.id ?? randomUUID();
  if (s.id) {
    const current = await tx.service.findUnique({ where: { id } });
    if (!current || current.slug !== s.slug || current.slug.startsWith("lab-"))
      reject("invalid");
  }
  const data = {
    name_vi: s.name,
    service_group: s.group,
    chair_minutes: s.chair,
    cleanup_minutes: s.cleanup,
    booking_mode: s.booking,
    needs_assistant: s.assistant,
    visible: s.visible,
  };
  if (s.id) await tx.service.update({ where: { id }, data });
  else await tx.service.create({ data: { ...data, id, slug: s.slug } });
  const people = await tx.staff.findMany({
    where: { code: { in: ["LAB-A", "LAB-B"] }, active: true },
    select: { id: true, code: true },
  });
  if (
    !people.some((p) => p.code === "LAB-A") ||
    ((s.assistant || s.both) && people.length !== 2)
  )
    reject("invalid");
  await tx.serviceStaff.updateMany({
    where: { service_id: id },
    data: { assigned: false },
  });
  for (const p of people)
    for (const duty of ["LEAD", "ASSIST"] as const) {
      if (
        duty === "ASSIST"
          ? !s.assistant || (!s.both && p.code === "LAB-A")
          : !s.both && p.code === "LAB-B"
      )
        continue;
      const create = { service_id: id, staff_id: p.id, duty };
      await tx.serviceStaff.upsert({
        where: { service_id_staff_id_duty: create },
        create,
        update: { assigned: true },
      });
    }
  for (const key of detailKeys)
    await content(tx, "service", id + "-" + key, s.details[key], s.visible, {
      service_id: id,
    });
  return id;
}
async function savePrice(tx: Tx, value: Price, actor: Actor) {
  const existing = value.id
    ? await tx.priceItem.findUnique({ where: { id: value.id } })
    : null;
  if (value.id && (!existing || existing.service_id !== value.service))
    reject("invalid");
  const service = await tx.service.findUnique({ where: { id: value.service } });
  if (!service || service.slug.startsWith("lab-")) reject("invalid");
  const data = {
    service_id: value.service,
    name: value.name,
    price_type: value.kind,
    mode: value.mode,
    unit: value.unit,
    min_vnd: BigInt(value.low),
    max_vnd: value.high === null ? null : BigInt(value.high),
    valid_from: new Date(value.date),
    warranty: value.warranty,
    note: value.note,
  };
  const row = existing
    ? await tx.priceItem.update({ where: { id: existing.id }, data })
    : await tx.priceItem.create({ data });
  await tx.priceHistory.create({
    data: {
      price_item_id: row.id,
      actor_id: actor.id,
      before_value: existing ? readPrice(existing) : Prisma.JsonNull,
      after_value: readPrice(row),
    },
  });
  return row.id;
}
async function savePost(tx: Tx, x: Article, actor: Actor) {
  const current = x.id
    ? await tx.post.findUnique({ where: { id: x.id } })
    : null;
  if (x.id && (!current || current.slug !== x.slug)) reject("invalid");
  if (
    !permits(actor.role, "publish") &&
    (x.visible ||
      current?.visible ||
      (current && current.author_id !== actor.id))
  )
    reject();
  const data = {
    visible: x.visible,
    reviewed_utc: x.visible ? new Date() : null,
  };
  const p = current
    ? await tx.post.update({ where: { id: current.id }, data })
    : await tx.post.create({
        data: { ...data, slug: x.slug, author_id: actor.id },
      });
  for (const key of ["title", "by", "body", "category"] as const)
    await content(tx, "article", p.id + "-" + key, x[key], x.visible, {
      post_id: p.id,
    });
  return p.id;
}
export async function manage(x: Command, actor: Actor) {
  if (
    !permits(
      actor.role,
      x.action === "read" || x.action === "article"
        ? "drafts"
        : x.action === "show"
          ? "visibility"
          : x.action === "service"
            ? "services"
            : x.action === "block" ||
                x.action === "promotion" ||
                x.action === "promoVisible"
              ? "publish"
              : "prices",
    )
  )
    reject();
  const prepared =
    x.action === "promotion" ? await preparePromotion(x.file) : undefined;
  return contentDb().$transaction(
    async (tx) => {
      if (x.action === "read") return management(tx, actor);
      await tx.$queryRaw`SELECT id FROM settings WHERE name='catalog' FOR UPDATE`;
      const state = await visibility(tx);
      if (state.revision !== x.revision) reject("stale");
      let resource: string;
      switch (x.action) {
        case "promotion": {
          if (!prepared) reject("invalid");
          const id = randomUUID();
          await storePromotion(id, prepared.bytes);
          state.promotion = {
            id,
            mime: prepared.mime,
            width: prepared.width,
            height: prepared.height,
            description: x.description,
            visible: true,
          };
          resource = id;
          break;
        }
        case "promoVisible":
          if (!state.promotion) reject("invalid");
          state.promotion.visible = x.visible;
          resource = state.promotion.id;
          break;
        case "price":
          resource = await savePrice(tx, x.value, actor);
          break;
        case "undo": {
          const change = await tx.priceHistory.findUnique({
            where: { id: x.id },
          });
          if (!change) reject("invalid");
          const after = price.parse(change.after_value),
            before = change.before_value
              ? price.parse(change.before_value)
              : { ...after, mode: "HIDDEN" as const };
          resource = await savePrice(tx, before, actor);
          break;
        }
        case "service":
          resource = await saveService(tx, x.value);
          break;
        case "article":
          resource = await savePost(tx, x.value, actor);
          break;
        case "block": {
          const b = x.value;
          resource = b.page + "/" + b.key;
          await content(
            tx,
            b.page,
            b.key,
            JSON.stringify({ title: b.title, text: b.text }),
            b.visible,
          );
          break;
        }
        case "show":
          resource = x.area;
          state.hidden = state.hidden.filter((k) => k !== x.area);
          if (!x.visible) state.hidden.push(x.area);
          break;
      }
      await tx.setting.update({
        where: { name: "catalog" },
        data: {
          actor_id: actor.id,
          value: { ...state, revision: state.revision + 1 },
        },
      });
      if (x.action !== "show" && x.action !== "promoVisible")
        await refreshSources(tx);
      await tx.auditLog.createMany({
        data: [
          {
            actor_id: actor.id,
            resource_type: "catalog",
            resource_id: resource,
            action:
              "CATALOG_" +
              ((x.action === "show" || x.action === "promoVisible") &&
              !x.visible
                ? "HIDE"
                : x.action.toUpperCase()),
          },
        ],
      });
      return management(tx, actor);
    },
    {
      timeout: 14000,
      isolationLevel: x.action === "read" ? "RepeatableRead" : "ReadCommitted",
    },
  );
}
