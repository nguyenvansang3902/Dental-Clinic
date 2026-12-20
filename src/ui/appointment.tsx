"use client";
import {
  dentistDisplay,
  displayVisit,
  displayDate,
  displayTime,
} from "@/i18n/display";
import { useEffect, useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CalendarPlus,
  Clock3,
  Copy,
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  RefreshCw,
  Sun,
  Sunrise,
} from "lucide-react";
import {
  clock,
  dateKey,
  midnight,
  mutable,
  weekday,
  type Availability,
  type Cmd,
  type Receipt,
} from "@/booking/rules";
import { request, issue, privatePath } from "./api-calendar";
import { AppointmentLookup, useExpiry } from "./appointment-lookup";

export function Times({
  query,
  pick,
}: {
  query: Extract<
    Cmd,
    { action: "slots" | "staffSlots" | "choices" | "options" }
  >;
  pick: (v: number) => void;
}) {
  const b = useTranslations("booking"),
    c = useTranslations("calendar");
  const [data, set] = useState<Availability>(),
    [error, fail] = useState(""),
    [index, select] = useState(0),
    [page, turn] = useState(0),
    [attempt, retry] = useState(0);
  const locale = useLocale();
  const earliestId = useId();
  const json = JSON.stringify(query);
  useEffect(() => {
    let live = true;
    request<Availability>(JSON.parse(json))
      .then((res) => {
        if (live) {
          set(res);
          fail("");
          const i = Math.max(
            0,
            res.days.findIndex((x) => x.times.length),
          );
          select(i);
          turn(Math.floor(i / 7));
        }
      })
      .catch((e) => {
        if (live) fail(issue(e));
      });
    return () => {
      live = false;
    };
  }, [json, attempt]);
  if (error)
    return (
      <div role="alert">
        <p className="error">{c(error)}</p>
        <button className="action" onClick={() => retry(attempt + 1)}>
          {c("retry")}
        </button>
      </div>
    );
  if (!data) return <p role="status">{b("loading")}</p>;
  const { days } = data,
    first = days.find((x) => x.times.length)?.times[0],
    active = days[index],
    slice = days.slice(page * 7, page * 7 + 14);
  function show(p: number) {
    turn(p);
    select(p * 7);
  }
  return (
    <div className="stack full picker">
      <div className="between">
        <button
          className="icon"
          disabled={!page}
          onClick={() => show(page - 1)}
          aria-label={b("prev")}
        >
          <ChevronLeft />
        </button>
        <strong>
          {c("range", {
            from: displayDate(slice[0].date, locale, true),
            to: displayDate(slice[slice.length - 1].date, locale, true),
          })}
        </strong>
        <button
          className="icon"
          disabled={page * 7 + 14 >= days.length}
          onClick={() => show(page + 1)}
          aria-label={b("next")}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="dates fortnight">
        {slice.map((x, i) => {
          const t = midnight(x.date),
            n = weekday(t);
          return (
            <button
              key={x.date}
              className="btn"

              aria-pressed={i + page * 7 === index}
              data-empty={!x.times.length}
              onClick={() => select(i + page * 7)}
            >
              <span>
                {locale !== "vi" && b.raw("weekday") === "{n}"
                  ? new Intl.DateTimeFormat(locale, {
                      weekday: "short",
                      timeZone: "Asia/Ho_Chi_Minh",
                    }).format(t)
                  : n === 7
                    ? c("sunday")
                    : b("weekday", { n: n + 1 })}
              </span>
              <strong>
                {x.date.slice(-2)}
                <span className="sr-only">/{x.date.slice(5, 7)}</span>
              </strong>
              <i />
            </button>
          );
        })}
      </div>
      <p className="hint">{c("zone")}</p>
      {first && (
        <div className="first-slot">
          <button
            className="btn primary"
            onClick={() => pick(first)}
            aria-describedby={earliestId}
          >
            <Clock3 />
            {b("soon")}
          </button>
          <span id={earliestId}>
            {b("timeExample", {
              hour: displayTime(first, locale),
              date: displayDate(dateKey(first), locale, true),
            })}
          </span>
        </div>
      )}
      <div className="stack full" aria-live="polite">
        <h2>
          {c("pickDay")} · {displayDate(active.date, locale)}
        </h2>
        {!active.times.length && (
          <p className="warning">{first ? b("empty") : c("unready")}</p>
        )}
        {[true, false].map((am) => {
          const times = active.times.filter((x) => clock(x) < "12:00" === am);
          return times.length ? (
            <div className="full" key={String(am)}>
              <div className="hours">
                {am ? <Sunrise /> : <Sun />}
                {c(am ? "morning" : "afternoon")}
              </div>
              <div className="picks">
                {times.map((t) => (
                  <button className="btn" key={t} onClick={() => pick(t)}>
                    {displayTime(t, locale)}
                  </button>
                ))}
              </div>
            </div>
          ) : null;
        })}
      </div>
    </div>
  );
}
export function CopyText({ value, title }: { value: string; title: string }) {
  const t = useTranslations("calendar"),
    [state, set] = useState("");
  return (
    <div className="full">
      <button
        className="action"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            set("copied");
          } catch {
            set("linkFailed");
          }
        }}
      >
        <Copy />
        {title}
      </button>
      {state && <p role="status">{t(state)}</p>}
      {state === "linkFailed" && (
        <textarea
          className="field"
          aria-label={title}
          readOnly
          onFocus={(e) => e.target.select()}
          value={value}
        />
      )}
    </div>
  );
}
function ics(a: Receipt, title: string) {
  const utc = (t: number) =>
    new Date(t).toISOString().replace(/[-:]|\.000/g, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//VTS//Calendar//VI",
    "BEGIN:VEVENT",
    "UID:" + a.calendarUid + "@vts.invalid",
    "DTSTAMP:" + utc(Date.now()),
    "DTSTART:" + utc(a.start),
    "DTEND:" + utc(a.end),
    "SUMMARY:" + title,
    "STATUS:" + (a.status === "PENDING" ? "TENTATIVE" : "CONFIRMED"),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const href = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }),
  );
  const el = document.createElement("a");
  el.href = href;
  el.download = "Vuon-Tam-Smile.ics";
  el.click();
  setTimeout(() => URL.revokeObjectURL(href), 30000);
}
export function CalendarButton({ a }: { a: Receipt }) {
  const t = useTranslations();
  return (
    <button className="action" onClick={() => ics(a, t("brand"))}>
      <CalendarPlus />
      {t("booking.ics")}
    </button>
  );
}
export function ReceiptLink({ token }: { token: string }) {
  const t = useTranslations("booking"),
    lang = useLocale();
  const path = privatePath(lang, token);
  return (
    <div className="private-links divider full">
      <strong>{t("keep")}</strong>
      <p className="hint">{t("private")}</p>
      <div className="actions">
        <a className="action" href={path}>
          <LockKeyhole />
          {t("manage")}
        </a>
        <CopyLink path={path} />
      </div>
    </div>
  );
}
function CopyLink({ path }: { path: string }) {
  const t = useTranslations("calendar");
  return <CopyText title={t("copy")} value={window.location.origin + path} />;
}
export default function OwnAppointment() {
  const locale = useLocale();
  const t = useTranslations(),
    c = useTranslations("calendar"),
    b = useTranslations("booking");
  const [key, setKey] = useState(""),
    [receipt, set] = useState<Receipt>(),
    [lookup, showLookup] = useState(false),
    [message, msg] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [mode, go] = useState(""),
    [start, pick] = useState(0);
  const expired = useExpiry(receipt?.completedUntil);
  const a = expired ? undefined : receipt;
  useEffect(() => {
    const token = location.hash.slice(1);
    let live = true;
    if (/^[a-f0-9]{64}$/.test(token))
      request<Receipt>({ action: "view", token })
        .then((x) => {
          if (live) {
            setKey(token);
            set(x);
          }
        })
        .catch((e) => {
          if (live) fail(issue(e));
        });
    else
      Promise.resolve().then(() => {
        if (!live) return;
        if (token) fail("invalid");
        else showLookup(true);
      });
    return () => {
      live = false;
    };
  }, []);
  async function run(x: Cmd, ok = "") {
    wait(true);
    fail("");
    msg("");
    try {
      set(await request<Receipt>(x));
      go("");
      pick(0);
      msg(ok);
    } catch (e) {
      if (issue(e) === "invalid") set(undefined);
      fail(issue(e));
    } finally {
      wait(false);
    }
  }
  const ref = { token: key, revision: a?.revision ?? 0 };
  return (
    <main id="main" className="workspace">
      <div className="wrap stage">
        <h1>{t("mine")}</h1>
        {lookup ? (
          <div className="panel lookup-page">
            <AppointmentLookup />
          </div>
        ) : (
          <div className="columns">
            <div className="panel stack">
              {(expired || error) && (
                <div role="alert" className="error">
                  {expired ? t("lookup.invalid") : c(error)}
                </div>
              )}
              {!a && (expired || error === "invalid") && <AppointmentLookup />}
              {message && (
                <p className="success" role="status">
                  {c(message)}
                </p>
              )}
              {!a && !error && !expired && (
                <p role="status">{t("lookup.loading")}</p>
              )}
              {a && (
                <>
                  <div className="between">
                    <span className="status-pill">{c(a.status)}</span>
                    <button
                      className="action"
                      disabled={busy}
                      onClick={() => run({ action: "view", token: key })}
                    >
                      <RefreshCw />
                      {c("refresh")}
                    </button>
                  </div>
                  <h2 className="booked-time">
                    {displayVisit(a.start, locale)}
                  </h2>
                  <dl className="details">
                    <dt>{b("code")}</dt>
                    <dd>{a.code}</dd>
                    <dt>{b("need")}</dt>
                    <dd>{a.service}</dd>
                    <dt>{b("dentist")}</dt>
                    <dd>{dentistDisplay(a.doctor, locale)}</dd>
                  </dl>
                  {a.reason && <p>{a.reason}</p>}
                  {a.alternative && (
                    <p>
                      {c("suggestion")} · {displayVisit(a.alternative, locale)}
                    </p>
                  )}
                  {mutable(a.status) && (
                    <>
                      {mode === "move" ? (
                        <>
                          <button
                            className="action"
                            onClick={() => {
                              go("");
                              pick(0);
                            }}
                          >
                            <ChevronLeft />
                            {c("keep")}
                          </button>
                          {start ? (
                            <div className="stack sample">
                              <strong>{displayVisit(start, locale)}</strong>
                              <button
                                className="btn primary"
                                disabled={busy}
                                onClick={() =>
                                  run(
                                    { ...ref, action: "move", start },
                                    "changeDone",
                                  )
                                }
                              >
                                {c("confirmTime")}
                              </button>
                              <button
                                className="action"
                                onClick={() => pick(0)}
                              >
                                {c("chooseTime")}
                              </button>
                            </div>
                          ) : (
                            <Times
                              query={{ action: "options", token: key }}
                              pick={pick}
                            />
                          )}
                        </>
                      ) : mode === "cancel" ? (
                        <div className="stack sample">
                          <strong>{c("sure")}</strong>
                          <div className="actions">
                            <button className="btn" onClick={() => go("")}>
                              {c("keep")}
                            </button>
                            <button
                              className="action cancel"
                              disabled={busy}
                              onClick={() => run({ ...ref, action: "cancel" })}
                            >
                              {c("confirm")}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="actions">
                            <button
                              className="btn primary"
                              onClick={() => go("move")}
                            >
                              {b("change")}
                            </button>
                            {a.canCancel ? (
                              <button
                                className="btn"
                                onClick={() => go("cancel")}
                              >
                                {c("cancel")}
                              </button>
                            ) : (
                              <p>{c("call")}</p>
                            )}
                          </div>
                          <CalendarButton a={a} />
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
            {a && (
              <aside className="panel stack">
                {a.completedUntil ? (
                  <p>
                    {t("lookup.until", {
                      time: displayVisit(a.completedUntil, locale),
                    })}
                  </p>
                ) : (
                  <>
                    <h2>{b("keep")}</h2>
                    <p>{b("private")}</p>
                  </>
                )}
                {(a.reminder || a.marketing) && <h3>{c("optional")}</h3>}
                {(["reminder", "marketing"] as const).map(
                  (k) =>
                    a[k] && (
                      <button
                        key={k}
                        className="btn"
                        disabled={busy}
                        onClick={() =>
                          run(
                            {
                              action: "consent",
                              ...ref,
                              withdraw:
                                k === "marketing" ? "MARKETING" : "REMINDER",
                            },
                            "saved",
                          )
                        }
                      >
                        {b(k)}
                      </button>
                    ),
                )}
              </aside>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
