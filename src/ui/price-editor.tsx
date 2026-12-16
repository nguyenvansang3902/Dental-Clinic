"use client";
import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Plus, PenLine, RotateCcw } from "lucide-react";
import {
  price,
  fee,
  modes,
  types,
  units,
  type Command,
  type Desk,
  type Price,
} from "@/catalog/contracts";
import { dateKey } from "@/booking/rules";
type Props = {
  data: Desk;
  history: boolean;
  save: (cmd: Command) => Promise<boolean>;
  errorBox: ReactNode;
};
export function PriceEditor({ data, history, save, errorBox }: Props) {
  const t = useTranslations("admin.editor"),
    d = useTranslations("directory");
  const [draft, set] = useState<Price>(),
    [preview, see] = useState(false),
    [undoId, undo] = useState(""),
    [invalid, fail] = useState(false),
    [filter, find] = useState("");
  const service = (id: string) => data.services.find((s) => s.id === id);
  const cost = (p: Price) => fee(p, d("from")) + " / " + d("unit." + p.unit);
  function begin(row?: Price, change = "") {
    set(row);
    undo(change);
    see(!!change);
    fail(false);
  }
  function change(p: Partial<Price>) {
    if (draft) set({ ...draft, ...p });
    see(false);
    fail(false);
  }
  function select(k: "mode" | "unit" | "kind", options: readonly string[]) {
    return (
      <label>
        {t(k)}
        <select
          className="field"
          value={draft?.[k]}
          onChange={(e) =>
            change({
              [k]: e.target.value,
              ...(k === "kind" ? { high: null } : {}),
            })
          }
        >
          {options.map((v) => (
            <option key={v} value={v}>
              {k === "unit" ? d("unit." + v) : t(v)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function summary(row: Price | null | undefined) {
    return row ? (
      <div>
        <p>
          {service(row.service)?.name} · {row.name}
        </p>
        <strong>{cost(row)}</strong>
        <p>
          {t(row.mode)} · {row.date.split("-").reverse().join("/")}
        </p>
        <p>{row.note}</p>
        {row.warranty && <p>{d("warranty", { text: row.warranty })}</p>}
      </div>
    ) : (
      <p>{t("new")}</p>
    );
  }
  function editor(p: Price) {
    const current = data.prices.find((i) => i.id === p.id);
    const revision = data.revision;
    return (
      <div className="editor-form">
        {!undoId && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const ok = price.safeParse(p);
              see(ok.success);
              fail(!ok.success);
              if (ok.success) set(ok.data);
            }}
          >
            <div className="editor-grid">
              <label>
                {t("service")}
                <select
                  className="field"
                  value={p.service}
                  disabled={!!p.id}
                  onChange={(e) => change({ service: e.target.value })}
                >
                  {data.services.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("pack")}
                <input
                  required
                  maxLength={140}
                  className="field"
                  value={p.name}
                  onChange={(e) => change({ name: e.target.value })}
                />
              </label>
              {select("unit", units)}
              {select("kind", types)}
              <label>
                {t("low")}
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={999999999999}
                  required
                  className="field"
                  value={p.low || ""}
                  onChange={(e) => change({ low: Number(e.target.value) })}
                />
              </label>
              {p.kind === "RANGE" && (
                <label>
                  {t("high")}
                  <input
                    className="field"
                    required
                    type="number"
                    inputMode="numeric"
                    min={p.low + 1}
                    max={999999999999}
                    value={p.high ?? ""}
                    onChange={(e) =>
                      change({ high: Number(e.target.value) || null })
                    }
                  />
                </label>
              )}
              <label>
                {t("date")}
                <input
                  type="date"
                  className="field"
                  required
                  min="1900-01-01"
                  max="9998-12-31"
                  value={p.date}
                  onChange={(e) => change({ date: e.target.value })}
                />
              </label>
              {select("mode", modes)}
              <label>
                {t("warranty")}
                <input
                  className="field"
                  maxLength={190}
                  value={p.warranty}
                  onChange={(e) => change({ warranty: e.target.value })}
                />
              </label>
              <label>
                {t("note")}
                <textarea
                  className="field"
                  rows={2}
                  maxLength={1500}
                  value={p.note}
                  onChange={(e) => change({ note: e.target.value })}
                />
              </label>
            </div>
            <p className="hint">{t("dateHint")}</p>
            {invalid && (
              <p className="error" role="alert">
                {t("invalid")}
              </p>
            )}
            {!preview && (
              <div className="editor-actions">
                <button className="btn primary" type="submit">
                  {t("preview")}
                </button>
                <button
                  className="action"
                  type="button"
                  onClick={() => begin()}
                >
                  {t("cancel")}
                </button>
              </div>
            )}
          </form>
        )}
        {preview && (
          <>
            <h3>{t("preview")}</h3>
            <div className="editor-grid comparison">
              <div>
                <h4>{t("previous")}</h4>
                {summary(current)}
              </div>
              <div>
                <h4>{t("next")}</h4>
                {summary(p)}
              </div>
            </div>
            {!service(p.service)?.visible ||
            data.hidden.includes("bang-gia") ||
            data.hidden.includes("dich-vu") ? (
              <p>{t("disabled")}</p>
            ) : p.mode === "REQUEST" ? (
              <p>{d("request")}</p>
            ) : p.mode === "PUBLIC" ? (
              <p>{d("reference")}</p>
            ) : null}
            {errorBox}
            <div className="editor-actions">
              <button
                className="btn primary"
                onClick={async () => {
                  if (
                    await save(
                      undoId
                        ? { action: "undo", id: undoId, revision }
                        : { action: "price", revision, value: p },
                    )
                  )
                    begin();
                }}
              >
                {t("confirm")}
              </button>
              <button className="action" onClick={() => begin()}>
                {t("cancel")}
              </button>
            </div>
          </>
        )}
      </div>
    );
  }
  if (history)
    return (
      <>
        {!data.changes.length && <p>{t("noRows")}</p>}
        {data.changes.map((h) => (
          <article key={h.id} className="editor-history">
            <p className="hint">
              {h.who} ·{" "}
              {new Date(h.at).toLocaleString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh",
              })}
            </p>
            <div className="editor-grid comparison">
              <div>
                <h3>{t("previous")}</h3>
                {summary(h.before)}
              </div>
              <div>
                <h3>{t("next")}</h3>
                {summary(h.after)}
              </div>
            </div>
            {!h.before && <p className="hint">{t("hideNew")}</p>}
            <button
              className="action"
              disabled={!!draft}
              onClick={() =>
                begin(h.before ?? { ...h.after, mode: "HIDDEN" }, h.id)
              }
            >
              <RotateCcw />
              {t("undo")}
            </button>
            {undoId === h.id && draft && editor(draft)}
          </article>
        ))}
      </>
    );
  if (!data.services.length) return <p>{t("missing")}</p>;
  const items = data.prices.filter((p) =>
    (service(p.service)?.name + " " + p.name)
      .toLowerCase()
      .includes(filter.trim().toLowerCase()),
  );
  return (
    <>
      <div className="editor-toolbar">
        <input
          className="field"
          type="search"
          aria-label={t("filter")}
          placeholder={t("filter")}
          value={filter}
          disabled={!!draft}
          onChange={(e) => find(e.target.value)}
        />
        <button
          className="btn primary"
          disabled={!!draft}
          onClick={() =>
            begin({
              service: data.services[0].id!,
              name: "",
              unit: "visit",
              kind: "FIXED",
              low: 0,
              high: null,
              mode: "HIDDEN",
              date: dateKey(Date.now()),
              warranty: "",
              note: "",
            })
          }
        >
          <Plus />
          {t("newPrice")}
        </button>
      </div>
      <p className="hint">{t("requestHint")}</p>
      {draft && !draft.id && editor(draft)}
      {!items.length && !draft && <p>{t("noRows")}</p>}
      {items.map((row) => (
        <div key={row.id}>
          <div className="editor-row">
            <div>
              <h3>{row.name}</h3>
              <p className="hint">{service(row.service)?.name}</p>
            </div>
            <strong>{cost(row)}</strong>
            <span className={row.mode === "PUBLIC" ? "editor-on" : "hint"}>
              {t(row.mode)}
            </span>
            <button
              className="action"
              disabled={!!draft}
              onClick={() => begin(row)}
            >
              <PenLine />
              {t("editPrice")}
            </button>
          </div>
          {draft && draft.id === row.id && editor(draft)}
        </div>
      ))}
    </>
  );
}
