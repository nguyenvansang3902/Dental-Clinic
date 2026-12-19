"use client";
import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Save,
  Languages,
} from "lucide-react";
import type { Row, Target } from "@/i18n/entries";
import { flags, language, labels } from "@/i18n/locales";
import { csrfForBrowser } from "./api-calendar";

async function post<T>(data: object) {
  const csrf = await csrfForBrowser();
  const res = await fetch("/api/noi-dung", {
    method: "POST",
    headers: { "content-type": "application/json", "x-vts-csrf": csrf },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.error);
  return result as T;
}
const issue = (e: unknown) =>
  e instanceof Error &&
  ["proof", "stale", "denied", "invalid"].includes(e.message)
    ? e.message
    : "unavailable";
const fold = (v: string) =>
  v.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("đ", "d");
export function TranslationOffice() {
  const t = useTranslations("admin.translations");
  const [locale, change] = useState<Target>("en"),
    [rows, load] = useState<Row[]>([]),
    [cycle, refresh] = useState(0);
  const [selection, select] = useState(""),
    [query, search] = useState(""),
    [group, filter] = useState(""),
    [state, limit] = useState("");
  const [edit, set] = useState<string>(),
    [busy, wait] = useState(true),
    [error, fail] = useState(""),
    [note, tell] = useState(""),
    [exporting, show] = useState(false);
  useEffect(() => {
    let live = true;
    post<{ rows: Row[] }>({ action: "list", locale })
      .then((r) => {
        if (live) load(r.rows);
      })
      .catch((e) => {
        if (live) fail(issue(e));
      })
      .finally(() => {
        if (live) wait(false);
      });
    return () => {
      live = false;
    };
  }, [locale, cycle]);
  const matching = rows.filter(
    (r) =>
      (!group || r.group === group) &&
      (!state || r.status === state) &&
      (!query ||
        fold([r.source, r.text, r.label].join(" ")).includes(fold(query))),
  );
  const index = Math.max(
    0,
    matching.findIndex((r) => r.key === selection),
  );
  const row = matching[index],
    value = edit ?? row?.text ?? "";
  const dirty = !!row && value !== row.text;
  function reset(key = "") {
    if (dirty && !window.confirm(t("discard"))) return false;
    select(key);
    set(undefined);
    tell("");
    fail("");
    show(false);
    return true;
  }
  function reload(target: Target) {
    if (reset()) {
      wait(true);
      load([]);
      change(target);
      refresh((v) => v + 1);
    }
  }
  async function save(action: "review" | "save") {
    if (!row || busy) return;
    wait(true);
    fail("");
    tell("");
    try {
      const { row: updated } = await post<{ row: Row }>({
        action,
        locale,
        key: row.key,
        stamp: row.stamp,
        text: value,
      });
      load(rows.map((r) => (r.key === updated.key ? updated : r)));
      set(undefined);
      select(updated.key);
      tell(action === "save" ? "saved" : "success");
    } catch (e) {
      fail(issue(e));
    } finally {
      wait(false);
    }
  }
  async function download(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fields = new FormData(e.currentTarget);
    e.currentTarget.reset();
    wait(true);
    fail("");
    tell("");
    try {
      const { csv } = await post<{ csv: string }>({
        action: "export",
        locale,
        password: fields.get("password"),
        code: fields.get("code"),
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
      );
      link.download = "Vuon-Tam-Smile-" + locale + ".csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      show(false);
      tell("file");
    } catch (e) {
      fail(issue(e));
    } finally {
      wait(false);
    }
  }
  return (
    <fieldset disabled={busy} className="translations" aria-label={t("title")}>
      <div className="tr-head">
        <div>
          <h2>
            <Languages aria-hidden />
            {t("title")}
          </h2>
          <p>{t("intro")}</p>
        </div>
        <button
          className="btn"
          aria-expanded={exporting}
          onClick={() => {
            show(!exporting);
            fail("");
            tell("");
          }}
        >
          <Download />
          {t("export")}
        </button>
      </div>
      {exporting && (
        <form className="tr-export" onSubmit={download}>
          <p>{t("proofHint")}</p>
          <label>
            {t("password")}
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              className="field"
            />
          </label>
          <label>
            {t("code")}
            <input
              name="code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              autoComplete="one-time-code"
              required
              className="field"
            />
          </label>
          <button className="btn primary">{t("download")}</button>
          <button
            className="action"
            type="button"
            onClick={() => {
              show(false);
              fail("");
            }}
          >
            {t("cancel")}
          </button>
        </form>
      )}
      <div className="tr-tools">
        <div className="tr-langs" role="group" aria-label={t("lang")}>
          {(["en", "zh"] as const).map((l) => (
            <button
              key={l}
              lang={language[l]}
              aria-pressed={locale === l}
              type="button"
              onClick={() => {
                if (l !== locale) reload(l);
              }}
            >
              <Image
                src={"/" + flags[l] + ".svg"}
                unoptimized
                width={23}
                height={16}
                alt=""
              />
              {labels[l].lang}
            </button>
          ))}
        </div>
        <span>
          {t("progress", {
            count: rows.filter((r) => r.status === "REVIEWED").length,
            total: rows.length,
          })}
        </span>
      </div>
      <div className="tr-filters">
        <label>
          {t("query")}
          <input
            type="search"
            className="field"
            value={query}
            onChange={(e) => {
              if (reset()) search(e.target.value);
            }}
          />
        </label>
        <label>
          {t("group")}
          <select
            className="field"
            value={group}
            onChange={(e) => {
              if (reset()) filter(e.target.value);
            }}
          >
            <option value="">{t("any")}</option>
            {Array.from(new Set(rows.map((r) => r.group))).map((g) => (
              <option key={g} value={g}>
                {t("groups." + g)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("state")}
          <select
            className="field"
            value={state}
            onChange={(e) => {
              if (reset()) limit(e.target.value);
            }}
          >
            <option value="">{t("any")}</option>
            {["DRAFT", "OUTDATED", "REVIEWED"].map((g) => (
              <option key={g} value={g}>
                {t(g)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <div className="error" role="alert">
          {t(error)}{" "}
          {["stale", "unavailable"].includes(error) && (
            <button className="action" onClick={() => reload(locale)}>
              {t("reload")}
            </button>
          )}
        </div>
      )}
      <p role="status">
        {note ? t(note) : !row && !error ? t(busy ? "busy" : "empty") : ""}
      </p>
      {row && (
        <>
          <div className="tr-bar">
            <strong>
              {t("groups." + row.group)}
              {row.label && " · " + row.label}
            </strong>
            <div>
              <button
                className="action"
                aria-label={t("prev")}
                disabled={!index}
                onClick={() => reset(matching[index - 1].key)}
              >
                <ChevronLeft />
              </button>
              <span>{t("position", { i: index + 1, n: matching.length })}</span>
              <button
                className="action"
                aria-label={t("next")}
                disabled={index + 1 >= matching.length}
                onClick={() => reset(matching[index + 1].key)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          <div className="tr-pair">
            <section>
              <div>
                <strong>{t("vi")}</strong>
                <span>{t("version", { n: row.version })}</span>
              </div>
              <p lang="vi">{row.source}</p>
              {row.pattern !== row.source && <code>{row.pattern}</code>}
            </section>
            <section>
              <div>
                <label htmlFor="translated" lang={language[locale]}>
                  {labels[locale].lang}
                </label>
                <span data-status={row.status}>{t(row.status)}</span>
              </div>
              <textarea
                className="field"
                id="translated"
                lang={language[locale]}
                rows={Math.min(14, Math.max(4, Math.ceil(value.length / 45)))}
                maxLength={15000}
                value={value}
                onChange={(e) => {
                  set(e.target.value);
                  fail("");
                  tell("");
                }}
              />
              {row.pattern.includes("{") && <small>{t("help")}</small>}
              {row.status === "OUTDATED" && (
                <p className="warning">{t("note")}</p>
              )}
              {row.by && row.at && (
                <small>
                  {t("who", {
                    by: row.by,
                    at: new Date(row.at).toLocaleString("vi-VN", {
                      timeZone: "Asia/Ho_Chi_Minh",
                    }),
                  })}
                </small>
              )}
            </section>
          </div>
          <div className="tr-save">
            {row.status === "REVIEWED" && <small>{t("warn")}</small>}
            <button
              className="btn"
              disabled={!value.trim()}
              onClick={() => save("save")}
            >
              <Save />
              {t("draft")}
            </button>
            <button
              className="btn primary"
              disabled={!value.trim() || (!dirty && row.status === "REVIEWED")}
              onClick={() => save("review")}
            >
              <Check />
              {t("review")}
            </button>
          </div>
        </>
      )}
    </fieldset>
  );
}
