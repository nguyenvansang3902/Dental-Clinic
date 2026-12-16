"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Phone, ChevronLeft, Plus, Trash2 } from "lucide-react";
import type { Desk, Item, Detail } from "@/booking/desk";
import {
  clock,
  day,
  mutable,
  when,
  dateKey,
  type Cmd,
  type Availability,
} from "@/booking/rules";
import { labels } from "@/i18n/locales";
import { notice } from "@/booking/message";
import { Times, CopyText } from "./appointment";
import { issue, privatePath, request } from "./api-calendar";

export type Send = (x: Cmd) => Promise<boolean>;
export function Process({
  item: x,
  send,
  drop,
  busy,
}: {
  item: Item;
  send: Send;
  drop: string;
  busy: boolean;
}) {
  const t = useTranslations(),
    a = useTranslations("admin"),
    c = useTranslations("calendar");
  const [data, set] = useState<Detail>(),
    [error, err] = useState(""),
    [mode, select] = useState(drop ? "MOVED" : ""),
    [reason, write] = useState(""),
    [time, pick] = useState(0),
    [due, schedule] = useState(x.recall ? dateKey(x.recall) : ""),
    [checked, check] = useState(false),
    [times, options] = useState<number[]>();
  const { id, revision, status } = x,
    ref = { id, revision };
  useEffect(() => {
    let live = true;
    request<Detail>({ action: "detail", id })
      .then((d) => {
        if (live) set(d);
      })
      .catch((e) => {
        if (live) err(issue(e));
      });
    if (drop)
      request<Availability>({ action: "choices", id })
        .then((d) => {
          if (live) options(d.days.find((y) => y.date === drop)?.times ?? []);
        })
        .catch((e) => {
          if (live) err(issue(e));
        });
    return () => {
      live = false;
    };
  }, [id, drop]);
  function change(to: Extract<Cmd, { action: "transition" }>["to"]) {
    return send({
      action: "transition",
      ...ref,
      to,
      reason: reason.trim() || undefined,
      alternative: time || undefined,
    });
  }
  function open(s: string) {
    pick(0);
    select(s);
    write("");
    check(false);
  }
  const pending = status === "PENDING",
    confirmed = status === "CONFIRMED";
  const href = data?.token
    ? location.origin + privatePath(data.locale, data.token)
    : "";
  const choice = mode === "MOVED" || mode === "REJECTED";
  return (
    <div className="stack full">
      <div className="between">
        <strong>{when(x.start)}</strong>
        <span className="status-pill">{c(status)}</span>
      </div>
      <p>{x.service}</p>
      {error && (
        <p role="alert" className="error">
          {c(error)}
        </p>
      )}
      {mode ? (
        <div className="stack full divider">
          <button className="action" onClick={() => open("")}>
            <ChevronLeft />
            {a("back")}
          </button>
          <h3>
            {mode === "MOVED"
              ? a("change")
              : mode === "REJECTED"
                ? a("reject")
                : mode === "CANCELLED_BY_CLINIC"
                  ? a("cancel")
                  : mode === "EXPIRED"
                    ? a("expired")
                    : a("reissue")}
          </h3>
          {mode === "REISSUED" ? (
            <>
              <label className="tick">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => check(e.target.checked)}
                />
                {a("verify")}
              </label>
              <button
                className="btn primary"
                disabled={!checked || busy}
                onClick={() =>
                  send({ action: "reissue", ...ref, verified: true })
                }
              >
                {a("reissue")}
              </button>
            </>
          ) : (
            <>
              {mode !== "MOVED" && (
                <label className="full">
                  {a("reason")}
                  <textarea
                    required
                    className="field"
                    maxLength={200}
                    value={reason}
                    onChange={(e) => write(e.target.value)}
                  />
                </label>
              )}
              {mode === "CANCELLED_BY_CLINIC" && (
                <label className="tick">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => check(e.target.checked)}
                  />
                  {a("cancelled")}
                </label>
              )}
              {choice && (
                <>
                  <strong>{a(mode === "REJECTED" ? "suggest" : "next")}</strong>
                  {time ? (
                    <div className="sample">
                      <strong>{when(time)}</strong>
                      <br />
                      <button className="action" onClick={() => pick(0)}>
                        {c("chooseTime")}
                      </button>
                    </div>
                  ) : drop && mode === "MOVED" && times?.length ? (
                    <div className="full">
                      <p>
                        {a("newTime")} · {drop}
                      </p>
                      <div className="picks">
                        {times.map((t) => (
                          <button
                            key={t}
                            className="btn"
                            onClick={() => pick(t)}
                          >
                            {clock(t)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <Times query={{ action: "choices", id }} pick={pick} />
                  )}
                </>
              )}
              {mode === "MOVED" ? (
                <button
                  className="btn primary"
                  disabled={!time || busy}
                  onClick={() =>
                    send({ action: "reschedule", ...ref, start: time })
                  }
                >
                  {c("confirmTime")}
                </button>
              ) : (
                <button
                  className="btn primary"
                  disabled={
                    busy ||
                    reason.trim().length < 2 ||
                    (mode === "REJECTED" && !time) ||
                    (mode === "CANCELLED_BY_CLINIC" && !checked)
                  }
                  onClick={() =>
                    change(
                      mode === "REJECTED"
                        ? "REJECTED"
                        : mode === "EXPIRED"
                          ? "EXPIRED"
                          : "CANCELLED_BY_CLINIC",
                    )
                  }
                >
                  {a(mode === "REJECTED" ? "decline" : "ask")}
                </button>
              )}
            </>
          )}
        </div>
      ) : (
        <>
          {data ? (
            <div className="sample">
              <strong>{data.person.name}</strong> · {labels[data.locale].lang} ·{" "}
              {c(data.source)}
              {data.person.child && (
                <p>
                  {t("booking.child")} · {data.person.guardian} ·{" "}
                  {data.person.relation}
                </p>
              )}
              <p>{data.person.email}</p>
              <p>{data.note}</p>
              <a className="action" href={"tel:" + data.person.mobile}>
                <Phone />
                {a("call")} {data.person.mobile}
              </a>
              {href ? (
                <CopyText
                  title={a("copyText")}
                  value={notice(data.locale, status, x.start, href)}
                />
              ) : (
                <p>{a("unknown")}</p>
              )}
              {data.locale !== "vi" && <p className="hint">{a("draft")}</p>}
              <p className="hint">{a("noCall")}</p>
            </div>
          ) : !error ? (
            <p>{t("booking.loading")}</p>
          ) : null}
          {x.notice && (
            <button
              className="btn primary"
              disabled={busy}
              onClick={() => send({ action: "notified", ...ref })}
            >
              {a("mark")}
            </button>
          )}
          <div className="actions">
            {pending && !x.affected && (
              <button
                className="btn primary"
                disabled={busy}
                onClick={() => change("CONFIRMED")}
              >
                {a("confirm")}
              </button>
            )}
            {confirmed && (
              <button
                className="btn primary"
                disabled={busy}
                onClick={() => change("ARRIVED")}
              >
                {a("arrive")}
              </button>
            )}
            {status === "ARRIVED" && (
              <button
                className="btn primary"
                disabled={busy}
                onClick={() => change("COMPLETED")}
              >
                {a("finish")}
              </button>
            )}
            {mutable(status) && (
              <button className="btn" onClick={() => open("MOVED")}>
                {t("booking.change")}
              </button>
            )}
            {pending && (
              <button className="action" onClick={() => open("REJECTED")}>
                {a("reject")}
              </button>
            )}
            {pending && (
              <button className="action" onClick={() => open("EXPIRED")}>
                {a("expired")}
              </button>
            )}
            {confirmed && (
              <button
                className="action cancel"
                onClick={() => open("CANCELLED_BY_CLINIC")}
              >
                {a("cancel")}
              </button>
            )}
            {confirmed && x.start <= new Date().getTime() && (
              <button
                className="action"
                disabled={busy}
                onClick={() => change("NO_SHOW")}
              >
                {a("absent")}
              </button>
            )}
          </div>
          {status === "COMPLETED" && (
            <div className="stack full divider">
              <label>
                {a("recall")}
                <input
                  className="field"
                  type="date"
                  value={due}
                  onChange={(e) => schedule(e.target.value)}
                />
              </label>
              <div className="actions">
                <button
                  className="btn primary"
                  disabled={!due || busy}
                  onClick={() => send({ action: "recall", ...ref, date: due })}
                >
                  {a("remind")}
                </button>
                {x.recall && (
                  <button
                    className="action"
                    onClick={() =>
                      send({ action: "recall", ...ref, date: null })
                    }
                  >
                    {a("recalled")}
                  </button>
                )}
              </div>
            </div>
          )}
          <button className="action" onClick={() => open("REISSUED")}>
            {a("reissue")}
          </button>
          <details className="full divider">
            <summary>{a("timeline")}</summary>
            {data?.events.map((e, i) => (
              <p key={i}>
                {when(e.at)} · {c(e.type)} {e.from && when(e.from)}{" "}
                {e.to && "→ " + when(e.to)} {e.reason}{" "}
                {e.alternative && when(e.alternative)}
              </p>
            ))}
          </details>
        </>
      )}
    </div>
  );
}
const minuteTime = (v: number) =>
  String(Math.floor(v / 60)).padStart(2, "0") +
  ":" +
  String(v % 60).padStart(2, "0");
const parse = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
export function Hours({
  data,
  send,
  busy,
  lock,
}: {
  data: Desk;
  send: Send;
  busy: boolean;
  lock: boolean;
}) {
  const a = useTranslations("admin");
  const [policy, update] = useState(data.policy),
    [open, edit] = useState(data.open),
    [chairs, choose] = useState(
      data.chairs.filter((c) => c.active).map((c) => c.id),
    );
  const [target, assign] = useState(""),
    [from, start] = useState(dateKey(data.now + day) + "T08:00"),
    [to, end] = useState(dateKey(data.now + day) + "T17:30");
  const days = a.raw("days") as string[];
  if (lock)
    return (
      <div className="stack full">
        <label className="full">
          {a("lockWhat")}
          <select
            className="field"
            value={target}
            onChange={(e) => assign(e.target.value)}
          >
            <option value="">{a("all")}</option>
            {data.people.map((s) => (
              <option key={s.id} value={s.id}>
                {s.display_name}
              </option>
            ))}
            {data.chairs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code}
              </option>
            ))}
          </select>
        </label>
        <label className="full">
          {a("from")}
          <input
            className="field"
            type="datetime-local"
            step={900}
            value={from}
            onChange={(e) => start(e.target.value)}
          />
        </label>
        <label className="full">
          {a("to")}
          <input
            className="field"
            type="datetime-local"
            step={900}
            value={to}
            onChange={(e) => end(e.target.value)}
          />
        </label>
        <p>{a("noCancel")}</p>
        <button
          className="btn primary"
          disabled={busy || !from || !to}
          onClick={() =>
            send({
              action: "lock",
              start: Date.parse(from + "+07:00"),
              end: Date.parse(to + "+07:00"),
              ...(!target
                ? {}
                : data.people.some((x) => x.id === target)
                  ? { staff: target }
                  : { chair: target }),
            })
          }
        >
          {a("lock")}
        </button>
      </div>
    );
  return (
    <div className="stack full">
      <fieldset>
        <legend>{a("chairs")}</legend>
        <div className="actions">
          {data.chairs.map((x) => (
            <label key={x.id} className="tick">
              <input
                type="checkbox"
                checked={chairs.includes(x.id)}
                onChange={(e) =>
                  choose(
                    e.target.checked
                      ? [...chairs, x.id]
                      : chairs.filter((v) => v !== x.id),
                  )
                }
              />
              {x.code}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="inputs">
        {(["minHours", "maxDays", "warnHours"] as const).map((k) => (
          <label key={k}>
            {a(k)}
            <input
              type="number"
              min="1"
              className="field"
              value={policy[k] || ""}
              onChange={(e) =>
                update({ ...policy, [k]: Number(e.target.value) })
              }
            />
          </label>
        ))}
      </div>
      <h3>{a("shifts")}</h3>
      {open.map((row, i) => (
        <div className="shift" key={i}>
          <select
            aria-label={a("day")}
            className="field"
            value={row.weekday}
            onChange={(e) =>
              edit(
                open.map((s, j) =>
                  i === j ? { ...s, weekday: Number(e.target.value) } : s,
                ),
              )
            }
          >
            {days.map((v, n) => (
              <option key={v} value={n + 1}>
                {v}
              </option>
            ))}
          </select>
          {(["from_minute", "to_minute"] as const).map((k) => (
            <input
              key={k}
              className="field"
              aria-label={a(k === "from_minute" ? "from" : "to")}
              type="time"
              step={900}
              value={minuteTime(row[k])}
              onChange={(e) =>
                edit(
                  open.map((s, j) =>
                    i === j ? { ...s, [k]: parse(e.target.value) } : s,
                  ),
                )
              }
            />
          ))}
          <button
            className="icon"
            aria-label={a("remove")}
            onClick={() => edit(open.filter((_, n) => i !== n))}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <button
        className="action"
        onClick={() =>
          edit([...open, { weekday: 7, from_minute: 480, to_minute: 720 }])
        }
      >
        <Plus />
        {a("more")}
      </button>
      <p>{a("reviewHours")}</p>
      <button
        className="btn primary"
        disabled={busy || !chairs.length || !open.length}
        onClick={() => send({ action: "schedule", chairs, open, policy })}
      >
        {a("save")}
      </button>
    </div>
  );
}
