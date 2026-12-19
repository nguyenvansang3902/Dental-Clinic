"use client";
import { TranslationOffice } from "./translation-office";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { PenLine, Plus, Eye, EyeOff, History } from "lucide-react";
import {
  areas,
  categories,
  sections,
  bookings,
  detailKeys,
  command,
  type Article,
  type Command,
  type Desk,
  type Area,
  type Section,
} from "@/catalog/contracts";
import { csrfForBrowser } from "./api-calendar";
import { PromotionEditor } from "./promotion-editor";
import { PriceEditor } from "./price-editor";

async function submit(data: Command) {
  const csrf = await csrfForBrowser();
  const headers = new Headers({ "x-vts-csrf": csrf });
  let body: FormData | string;
  if (data.action === "promotion") {
    body = new FormData();
    body.set("revision", String(data.revision));
    body.set("description", data.description);
    body.set("file", data.file);
  } else {
    headers.set("content-type", "application/json");
    body = JSON.stringify(data);
  }
  const r = await fetch("/api/noi-dung", { method: "POST", headers, body });
  const result = await r.json();
  if (!r.ok) throw Error(result.error);
  return result as Desk;
}
const issue = (e: unknown) =>
  e instanceof Error &&
  [
    "stale",
    "denied",
    "invalid",
    "unavailable",
    "exists",
    "portraitOnly",
    "badMedia",
  ].includes(e.message)
    ? e.message
    : "offline";
const tabs = [
  "services",
  "prices",
  "changes",
  "promotion",
  "posts",
  "blocks",
  "translations",
  "show",
] as const;
type Tab = (typeof tabs)[number];
export default function CatalogOffice({ owner }: { owner: boolean }) {
  const t = useTranslations("admin.editor"),
    d = useTranslations("directory");
  const [tab, select] = useState<Tab>(owner ? "services" : "posts");
  const [data, load] = useState<Desk>();
  const [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [saved, done] = useState(false);
  const [id, edit] = useState(""),
    [filter, find] = useState("");
  useEffect(() => {
    let mounted = true;
    submit({ action: "read" })
      .then((v) => {
        if (mounted) load(v);
      })
      .catch((e) => {
        if (mounted) fail(issue(e));
      });
    return () => {
      mounted = false;
    };
  }, []);
  function open(key: string) {
    edit(key);
    done(false);
    fail("");
  }
  async function save(input: Command) {
    if (busy) return false;
    const parsed = command.safeParse(input);
    if (!parsed.success) {
      fail("invalid");
      done(false);
      return false;
    }
    wait(true);
    fail("");
    done(false);
    try {
      load(await submit(parsed.data));
      edit("");
      done(input.action !== "read");
      return true;
    } catch (e) {
      fail(issue(e));
      return false;
    } finally {
      wait(false);
    }
  }
  const errorBox = error && (
    <div className="error" role="alert">
      {t(error)}{" "}
      {error !== "invalid" && (
        <button
          type="button"
          className="action"
          onClick={() => save({ action: "read" })}
        >
          {t("reload")}
        </button>
      )}
    </div>
  );
  const label = (key: Area) =>
    sections.includes(key as Section) ? d("names." + key) : t(key);
  const title = t(owner ? "title" : "content");
  function visibility(data: Desk, keys: readonly Area[], heading: string) {
    return (
      <div>
        <h2>{t(heading)}</h2>
        {keys.map((area) => {
          const visible = !data.hidden.includes(area);
          return (
            <div className="editor-row" key={area}>
              <span>{label(area)}</span>
              <button
                type="button"
                role="switch"
                aria-label={label(area)}
                aria-checked={visible}
                className="action"
                onClick={() =>
                  save({
                    action: "show",
                    area,
                    visible: !visible,
                    revision: data.revision,
                  })
                }
              >
                {visible ? <Eye /> : <EyeOff />}
                {t(visible ? "on" : "off")}
              </button>
            </div>
          );
        })}
      </div>
    );
  }
  function content(data: Desk) {
    if (tab === "translations" && owner) return <TranslationOffice />;
    if (tab === "promotion" && owner)
      return <PromotionEditor key={data.revision} data={data} save={save} />;
    if (tab === "show")
      return (
        <div className="visibility-groups">
          {visibility(data, sections, "pages")}
          {visibility(data, areas.slice(sections.length), "homeBlocks")}
        </div>
      );
    if (tab === "changes" || tab === "prices")
      return (
        <PriceEditor
          key={tab + data.revision}
          history={tab === "changes"}
          data={data}
          save={save}
          errorBox={errorBox}
        />
      );
    const services = tab === "services",
      posts = tab === "posts";
    const items = services
      ? data.services.map((s) => ({
          key: s.id!,
          title: s.name,
          caption: s.group + " · " + t(s.booking),
          visible: s.visible,
        }))
      : posts
        ? data.articles.map((p) => ({
            key: p.id!,
            title: p.title,
            caption: d("categories." + p.category) + " · " + p.by,
            visible: p.visible,
          }))
        : data.blocks.map((b) => ({
            key: b.page + "/" + b.key,
            title: b.title,
            caption: label(b.page),
            visible: b.visible,
          }));
    const filtered = items.filter((item) =>
      item.title.toLowerCase().includes(filter.trim().toLowerCase()),
    );
    const s = data.services.find((i) => i.id === id),
      p = data.articles.find((i) => i.id === id),
      b = data.blocks.find((i) => i.page + "/" + i.key === id);
    function write(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const get = (k: string) => String(form.get(k) ?? "");
      const revision = data.revision,
        slug = get("slug"),
        visible = form.has("visible");
      if (services)
        void save({
          action: "service",
          revision,
          value: {
            id: s?.id,
            slug,
            visible,
            name: get("name"),
            group: get("group"),
            booking: get("booking") as (typeof bookings)[number],
            chair: Number(get("chair")),
            cleanup: Number(get("cleanup")),
            both: form.has("both"),
            assistant: form.has("assistant"),
            details: Object.fromEntries(
              detailKeys.map((k) => [k, get(k)]),
            ) as Record<(typeof detailKeys)[number], string>,
          },
        });
      else if (posts)
        void save({
          action: "article",
          revision,
          value: {
            id: p?.id,
            category: get("category") as Article["category"],
            slug,
            title: get("title"),
            by: get("by"),
            body: get("body"),
            visible:
              (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                "value",
              ) === "publish",
          },
        });
      else
        void save({
          action: "block",
          revision,
          value: {
            page: b?.page ?? (get("page") as Section),
            key: slug,
            title: get("title"),
            text: get("text"),
            visible,
          },
        });
    }
    const toggle = (k: string, value = false) => (
      <label className="editor-toggle">
        <input type="checkbox" name={k} defaultChecked={value} />
        {t(k)}
      </label>
    );
    const field = (
      name: string,
      key: string,
      value = "",
      range?: [number, number],
    ) => (
      <label>
        {t(key)}
        <input
          className="field"
          required
          name={name}
          defaultValue={value}
          type={range ? "number" : "text"}
          min={range?.[0]}
          max={range?.[1]}
          maxLength={140}
        />
      </label>
    );
    const form = (
      <form className="editor-form" key={id} onSubmit={write}>
        <div className="editor-grid">
          {services ? (
            <>
              {field("name", "name", s?.name)}
              {field("group", "group", s?.group)}
            </>
          ) : (
            field("title", posts ? "article" : "heading", p?.title ?? b?.title)
          )}
          <label>
            {t(services || posts ? "slug" : "key")}
            <input
              className="field"
              name="slug"
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              maxLength={80}
              readOnly={id !== "+"}
              defaultValue={s?.slug ?? p?.slug ?? b?.key}
            />
            <span className="hint">{t("slugHint")}</span>
          </label>
          {services ? (
            <>
              <label>
                {t("booking")}
                <select
                  className="field"
                  name="booking"
                  defaultValue={s?.booking ?? "CONSULT_ONLY"}
                >
                  {bookings.map((k) => (
                    <option value={k} key={k}>
                      {t(k)}
                    </option>
                  ))}
                </select>
                <span className="hint">{t("restricted")}</span>
              </label>
              {field("chair", "chair", String(s?.chair ?? 30), [15, 480])}
              {field("cleanup", "cleanup", String(s?.cleanup ?? 15), [0, 120])}
              {toggle("both", s?.both)}
              {toggle("assistant", s?.assistant)}
            </>
          ) : posts ? (
            <>
              <label>
                {d("category")}
                <select
                  name="category"
                  className="field"
                  defaultValue={p?.category ?? "knowledge"}
                >
                  {categories.map((k) => (
                    <option key={k} value={k}>
                      {d("categories." + k)}
                    </option>
                  ))}
                </select>
              </label>
              {field("by", "author", p?.by)}
            </>
          ) : (
            <label>
              {t("page")}
              <select
                className="field"
                name="page"
                defaultValue={b?.page}
                disabled={!!b}
              >
                {sections.map((k) => (
                  <option key={k} value={k}>
                    {label(k)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {services ? (
          <>
            <p>
              {t("lead")} {t("sample")}
            </p>
            <h3>{t("inside")}</h3>
            <div className="editor-grid">
              {detailKeys.map((k) => (
                <label key={k}>
                  {d("details." + k)}
                  <textarea
                    name={k}
                    className="field"
                    rows={3}
                    maxLength={1500}
                    defaultValue={s?.details[k]}
                  />
                </label>
              ))}
            </div>
          </>
        ) : (
          <label>
            {t("body")}
            <textarea
              className="field"
              name={posts ? "body" : "text"}
              rows={9}
              required
              defaultValue={p?.body ?? b?.text}
              maxLength={posts ? 12000 : 10000}
            />
          </label>
        )}
        {!posts && toggle("visible", s?.visible ?? b?.visible)}
        {errorBox}
        <div className="editor-actions">
          <button type="submit" className="btn primary">
            {t(posts ? "draft" : "save")}
          </button>
          {owner && posts && (
            <button type="submit" className="btn" value="publish">
              {t("review")}
            </button>
          )}
          <button type="button" className="action" onClick={() => open("")}>
            {t("cancel")}
          </button>
        </div>
      </form>
    );
    return (
      <>
        <div className="editor-toolbar">
          <input
            type="search"
            className="field"
            aria-label={t("filter")}
            placeholder={t("filter")}
            value={filter}
            disabled={!!id}
            onChange={(e) => find(e.target.value)}
          />
          <button
            className="btn primary"
            disabled={!!id}
            onClick={() => open("+")}
          >
            <Plus />
            {t(services ? "add" : posts ? "addPost" : "addBlock")}
          </button>
        </div>
        {id === "+" && form}
        {!items.length && <p>{t("noRows")}</p>}
        {filtered.map((item) => (
          <div key={item.key}>
            <div className="editor-row">
              <div>
                <h3>{item.title}</h3>
                <p className="hint">{item.caption}</p>
              </div>
              <span className={item.visible ? "editor-on" : "hint"}>
                {t(item.visible ? "on" : posts ? "draftLabel" : "off")}
              </span>
              {(owner || !item.visible) && (
                <button
                  className="action"
                  disabled={!!id && id !== item.key}
                  aria-expanded={id === item.key}
                  onClick={() => open(id === item.key ? "" : item.key)}
                >
                  <PenLine />
                  {t(id === item.key ? "close" : "edit")}
                </button>
              )}
            </div>
            {id === item.key && form}
          </div>
        ))}
      </>
    );
  }
  return (
    <main className="catalog-office" id="main">
      <div className="wrap">
        <h1>{title}</h1>
        {owner && (
          <nav aria-label={title}>
            {tabs.map((k) => (
              <button
                className="action"
                key={k}
                disabled={busy}
                aria-pressed={k === tab}
                onClick={() => {
                  select(k);
                  open("");
                  find("");
                }}
              >
                {k === "changes" && <History />}
                {t(k)}
              </button>
            ))}
          </nav>
        )}
        {(!data || (!id && tab !== "changes" && tab !== "prices")) && errorBox}
        <p role="status">{saved ? t("saved") : !data && !error ? "…" : ""}</p>
        {!owner && <p>{t("hint")}</p>}
        {data && (
          <fieldset className="editor-paper" disabled={busy}>
            {content(data)}
          </fieldset>
        )}
      </div>
    </main>
  );
}
