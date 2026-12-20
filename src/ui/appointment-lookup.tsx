"use client";
import { dentistDisplay, displayVisit } from "@/i18n/display";
import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CalendarCheck2,
  Check,
  Clock3,
  Copy,
  LockKeyhole,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  day,
  lookupCode,
  mutable,
  type AppointmentSummary,
} from "@/booking/rules";
import { request, issue } from "./api-calendar";

export function BookingCode({ code }: { code: string }) {
  const t = useTranslations("lookup"),
    b = useTranslations("booking");
  const [state, setState] = useState<"copy" | "copied" | "manual">("copy");
  const text = useRef<HTMLHeadingElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      if (text.current) window.getSelection()?.selectAllChildren(text.current);
      setState("manual");
    }
  }
  return (
    <div className="ticket full">
      <div className="ticket-row">
        <div>
          <p>{b("code")}</p>
          <h2 className="code" ref={text}>
            {code}
          </h2>
        </div>
        <button type="button" className="btn primary" onClick={copy}>
          {state === "copied" ? <Check /> : <Copy />}
          <span aria-live="polite">
            {t(state === "copied" ? "copied" : "copy")}
          </span>
        </button>
      </div>
      {state === "manual" && <p role="status">{t("manual")}</p>}
      <p className="hint">{t("save")}</p>
    </div>
  );
}

// Browsers can suspend timers in background tabs. Recheck on return as well.
export function useExpiry(until?: number) {
  const [elapsed, setElapsed] = useState<number>();
  useEffect(() => {
    if (!until) return;
    let timer: number;
    function check() {
      window.clearTimeout(timer);
      const remaining = until! - Date.now();
      if (remaining <= 0) setElapsed(until);
      else timer = window.setTimeout(check, Math.min(day, remaining));
    }
    timer = window.setTimeout(check, 0);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, [until]);
  return until !== undefined && elapsed === until;
}

export function AppointmentLookup({ focus = false }: { focus?: boolean }) {
  const t = useTranslations("lookup"),
    b = useTranslations("booking"),
    c = useTranslations("calendar");
  const locale = useLocale();
  const field = useRef<HTMLInputElement>(null),
    output = useRef<HTMLDivElement>(null);
  const id = useId();
  const [code, setCode] = useState(""),
    [result, setResult] = useState<AppointmentSummary>(),
    [error, setError] = useState(""),
    [busy, wait] = useState(false);
  const expired = useExpiry(result?.expiresAt);
  const a = expired ? undefined : result;
  const message = expired ? "invalid" : error;
  const invalid = message === "invalid" || message === "required";
  const showing = !!a;
  useEffect(() => {
    if (showing) output.current?.focus({ preventScroll: true });
    else if (focus) field.current?.focus();
  }, [showing, focus]);
  async function search() {
    if (busy) return;
    const parsed = lookupCode.safeParse(code);
    if (!parsed.success) {
      setError(code.trim() ? "invalid" : "required");
      field.current?.focus();
      return;
    }
    wait(true);
    setError("");
    try {
      const data = await request<AppointmentSummary>({
        action: "lookup",
        code: parsed.data,
      });
      setResult(data);
      setCode(data.code);
    } catch (e) {
      const problem = issue(e);
      setResult(undefined);
      setError(problem === "bad" ? "invalid" : problem);
      field.current?.focus();
    } finally {
      wait(false);
    }
  }
  if (!a)
    return (
      <form
        className="lookup stack full"
        autoComplete="off"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <p className="hint">{t("help")}</p>
        <div className="full">
          <label htmlFor={id}>{b("code")}</label>
          <input
            ref={field}
            className="field"
            id={id}
            required
            type="text"
            maxLength={64}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder={t("placeholder")}
            value={code}
            readOnly={busy}
            aria-invalid={invalid}
            aria-describedby={message ? id + "-error" : undefined}
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
              setResult(undefined);
            }}
          />
          {message && (
            <p id={id + "-error"} role="alert" className="error">
              {invalid ? t(message) : c(message)}
            </p>
          )}
        </div>
        <button type="submit" className="btn primary full" disabled={busy}>
          <Search />
          {t(busy ? "loading" : "submit")}
        </button>
        <p className="hint lookup-note">
          <LockKeyhole />
          {t("private")}
        </p>
      </form>
    );
  const positive =
    a.status === "CONFIRMED" ||
    a.status === "COMPLETED" ||
    a.status === "ARRIVED";
  return (
    <div className="lookup stack full">
      <div
        className="lookup-result full"
        ref={output}
        tabIndex={-1}
        aria-live="polite"
      >
        <div className="visit-state" data-status={a.status}>
          {positive ? <CalendarCheck2 /> : <Clock3 />}
          <strong>{c(a.status)}</strong>
        </div>
        <dl className="details">
          <dt>{b("time")}</dt>
          <dd>{displayVisit(a.start, locale)}</dd>
          <dt>{b("dentist")}</dt>
          <dd>{dentistDisplay(a.doctor, locale)}</dd>
          <dt>{b("code")}</dt>
          <dd>{a.code}</dd>
        </dl>
      </div>
      <p className="hint">
        {a.status === "COMPLETED"
          ? t("until", { time: displayVisit(a.expiresAt, locale) })
          : mutable(a.status)
            ? t("manage")
            : a.status === "ARRIVED"
              ? t("period")
              : t("private")}
      </p>
      <div className="between">
        <button
          className="action"
          disabled={busy}
          onClick={() => {
            setResult(undefined);
            setCode("");
            requestAnimationFrame(() => field.current?.focus());
          }}
        >
          {t("another")}
        </button>
        <button className="btn" disabled={busy} onClick={search}>
          <RefreshCw />
          {busy ? t("loading") : c("refresh")}
        </button>
      </div>
    </div>
  );
}
