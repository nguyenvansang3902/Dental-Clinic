"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleAlert,
  Clock3,
  Check,
  ChevronRight,
  LockKeyhole,
  MapPin,
  CalendarPlus,
} from "lucide-react";
import { labels, type Locale } from "@/i18n/locales";
import { Chat, Demo, Popup, LanguageChoice } from "./shared";
import { sample, sampleSlots, contact } from "./demo";

const blank = {
  name: "",
  mobile: "",
  email: "",
  note: "",
  relative: false,
  child: false,
  guardian: "",
  relation: "",
};
const initialConsent = { processing: false, reminder: false, marketing: false };

function Slots({
  index,
  select,
  pick,
}: {
  index: number;
  select: (n: number) => void;
  pick: (time: string, index: number) => void;
}) {
  const b = useTranslations("booking");
  const [readyIndex, setReadyIndex] = useState(-1);
  useEffect(() => {
    const clock = setTimeout(() => setReadyIndex(index), 220);
    return () => clearTimeout(clock);
  }, [index]);
  const week = index < 4 ? 0 : 4;
  return (
    <>
      <div className="between">
        <h2>{b("month")}</h2>
        <button className="action" onClick={() => select(week ? 0 : 4)}>
          {week ? <ArrowLeft /> : null}
          {b(week ? "prev" : "next")}
          {!week ? <ChevronRight /> : null}
        </button>
      </div>
      <div className="dates">
        {[0, 1, 2, 3].map((i) => (
          <button
            key={i}
            className="btn"
            aria-pressed={index === week + i}
            onClick={() => select(week + i)}
          >
            {b("weekday", { n: i + 2 })}
            <strong>{21 + (week / 4) * 7 + i}</strong>
          </button>
        ))}
      </div>
      <p className="hint">{b("zone")}</p>
      <h2>
        {b("day", {
          weekday: (index % 4) + 2,
          d: 21 + (week / 4) * 7 + (index % 4),
        })}
      </h2>
      <div aria-live="polite" className="actions">
        {readyIndex !== index ? (
          <p>{b("loading")}</p>
        ) : sampleSlots[index].length ? (
          sampleSlots[index].map((time) => (
            <button
              key={time}
              onClick={() => pick(time, index)}
              className="btn"
            >
              {time}
            </button>
          ))
        ) : (
          <p className="warning">{b("empty")}</p>
        )}
      </div>
      <button className="btn primary" onClick={() => pick(sample.first, 0)}>
        <Clock3 />
        {b("soon")}
      </button>
    </>
  );
}

export default function Booking({ initial }: { initial: number }) {
  const t = useTranslations(),
    b = useTranslations("booking"),
    locale = useLocale() as Locale;
  const [step, setStep] = useState(0),
    [need, setNeed] = useState(initial),
    [index, setIndex] = useState(0),
    [time, setTime] = useState(""),
    [doctor, setDoctor] = useState("auto");
  const [who, setWho] = useState(blank),
    [lang, setLang] = useState(locale),
    [errors, setErrors] = useState<string[]>([]),
    [consent, setConsent] = useState(initialConsent);
  const needs = b.raw("needs") as string[];
  const doctorName = doctor === "auto" ? b("auto") : t("doctor");
  function go(s: number) {
    setErrors([]);
    setStep(s);
    requestAnimationFrame(() => {
      document.getElementById("stage")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  function fail(keys: string[]) {
    setErrors(keys);
    requestAnimationFrame(() => document.getElementById(keys[0])?.focus());
  }
  function review() {
    const parsed = contact.safeParse(who);
    if (!parsed.success)
      return fail(parsed.error.issues.map((i) => String(i.path[0])));
    go(3);
  }
  function field(
    key: "name" | "mobile" | "email" | "guardian" | "relation" | "note",
  ) {
    const invalid = errors.includes(key);
    return (
      <div className={key === "note" ? "full" : ""}>
        <label htmlFor={key}>{b(key)}</label>
        <input
          className="field"
          id={key}
          required={key !== "note" && key !== "email"}
          maxLength={
            key === "email"
              ? 254
              : key === "note"
                ? 300
                : key === "relation"
                  ? 60
                  : 90
          }
          type={key === "mobile" ? "tel" : key === "email" ? "email" : "text"}
          autoComplete="off"
          value={who[key]}
          aria-invalid={invalid}
          aria-describedby={invalid ? key + "-error" : undefined}
          onChange={(e) => {
            setWho({ ...who, [key]: e.target.value });
            setErrors(errors.filter((k) => k !== key));
          }}
        />
        {invalid && (
          <span className="error" role="alert" id={key + "-error"}>
            {b("errors." + key)}
          </span>
        )}
      </div>
    );
  }
  const summary = (
    <dl className="details">
      <dt>{b("need")}</dt>
      <dd>{needs[need]}</dd>
      {step > 1 && (
        <>
          <dt>{b("time")}</dt>
          <dd>
            {time} · {21 + Math.floor(index / 4) * 7 + (index % 4)}/12/2026
          </dd>
        </>
      )}
      <dt>{b("dentist")}</dt>
      <dd>{doctorName}</dd>
    </dl>
  );
  return (
    <main className="workspace" id="main">
      <div className="steps-head">
        <Demo />
        <div className="wrap">
          <div className="between">
            {step === 0 || step === 4 ? (
              <Link className="action" href={"/" + locale}>
                <ArrowLeft />
                {t("home")}
              </Link>
            ) : (
              <button className="action" onClick={() => go(step - 1)}>
                <ArrowLeft />
                {b(step === 3 ? "edit" : "back")}
              </button>
            )}
            <span className="step-label">
              {step === 4 ? b("done") : b("step", { n: step + 1 })}
            </span>
          </div>
          {step < 4 && (
            <div className="progress" aria-hidden>
              {[0, 1, 2, 3].map((n) => (
                <span key={n} className={n <= step ? "filled" : ""} />
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="wrap stage">
        <h1 id="stage" tabIndex={-1}>
          {b.raw("steps")[step]}
        </h1>
        <div className="columns" key={step}>
          <div className="panel stack">
            {step === 0 && (
              <>
                <fieldset className="needs-choice">
                  <legend className="tag">{b("choose")}</legend>
                  {needs.map((v, i) => (
                    <label className="row" key={v}>
                      <input
                        type="radio"
                        id={i === 0 ? "need" : undefined}
                        name="need"
                        required
                        aria-describedby={
                          errors.includes("need") ? "need-error" : undefined
                        }
                        checked={need === i}
                        onChange={() => {
                          setNeed(i);
                          setErrors([]);
                        }}
                      />
                      {v}
                      {need === i ? <Check /> : <ArrowRight />}
                    </label>
                  ))}
                </fieldset>
                {errors.length > 0 && (
                  <p className="error" id="need-error" role="alert">
                    {b("needMissing")}
                  </p>
                )}
                <p>{b("consult")}</p>
                <button
                  className="btn primary"
                  onClick={() => (need < 0 ? fail(["need"]) : go(1))}
                >
                  <ArrowRight />
                  {b("pickTime")}
                </button>
              </>
            )}
            {step === 1 && (
              <>
                <label className="full">
                  {b("dentist")}
                  <select
                    className="field"
                    value={doctor}
                    onChange={(e) => setDoctor(e.target.value)}
                  >
                    <option value="auto">{b("auto")}</option>
                    <option value="owner">{t("doctor")}</option>
                  </select>
                </label>
                <Slots
                  index={index}
                  select={setIndex}
                  pick={(s, i) => {
                    setTime(s);
                    setIndex(i);
                    go(2);
                  }}
                />
              </>
            )}
            {step === 2 && (
              <>
                <p>{b("required")}</p>
                <div className="sample">
                  <p>{b("privacy")}</p>
                  <button
                    className="action"
                    onClick={() => {
                      setErrors([]);
                      setWho({
                        ...blank,
                        name: b("example"),
                        mobile: sample.phone,
                        email: sample.email,
                      });
                    }}
                  >
                    {b("fill")}
                    <ArrowRight />
                  </button>
                </div>
                <div className="inputs">
                  {field("name")}
                  {field("mobile")}
                  {field("email")}
                  <div>
                    <span>{b("contact")}</span>
                    <LanguageChoice selected={lang} change={setLang} />
                  </div>
                  {field("note")}
                </div>
                <div className="full">
                  {(["relative", "child"] as const).map((k) =>
                    k === "relative" || who.relative ? (
                      <label key={k} className="tick">
                        <input
                          type="checkbox"
                          checked={who[k]}
                          onChange={(e) => {
                            setWho({ ...who, [k]: e.target.checked });
                            setErrors([]);
                          }}
                        />
                        {b(k)}
                      </label>
                    ) : null,
                  )}
                  {who.relative && who.child && (
                    <div className="inputs">
                      {field("guardian")}
                      {field("relation")}
                    </div>
                  )}
                </div>
                <button className="btn primary" onClick={review}>
                  <ArrowRight />
                  {b("review")}
                </button>
              </>
            )}
            {step === 3 && (
              <>
                {summary}
                <div className="divider">
                  <strong>{who.name}</strong>
                  <p>
                    {who.mobile.slice(0, 3)} ••• •• {who.mobile.slice(-2)} ·{" "}
                    {labels[lang].lang}
                  </p>
                  <p>{who.email}</p>
                  <p>{who.note}</p>
                  {who.relative && (
                    <p>
                      {b("relative")}
                      {who.child && " · " + who.guardian + " · " + who.relation}
                    </p>
                  )}
                </div>
                <div className="divider">
                  <p>{b("necessary")}</p>
                  <Popup title={t("policy")} body={t("pop.policy")}>
                    <p>{t("legal")}</p>
                  </Popup>
                </div>
                <div className="full">
                  {(["processing", "reminder", "marketing"] as const).map(
                    (k) => (
                      <div key={k}>
                        <label className="tick">
                          <input
                            id={k}
                            aria-invalid={errors.includes(k)}
                            aria-describedby={
                              errors.includes(k) ? "consent-error" : undefined
                            }
                            type="checkbox"
                            required={k === "processing"}
                            checked={consent[k]}
                            onChange={(e) => {
                              setConsent({ ...consent, [k]: e.target.checked });
                              if (k === "processing") setErrors([]);
                            }}
                          />
                          {b(k)}
                        </label>
                        {k === "processing" && errors.length > 0 && (
                          <p className="error" id="consent-error" role="alert">
                            {b("consentError")}
                          </p>
                        )}
                      </div>
                    ),
                  )}
                </div>
                <p className="hint">{b("withdraw")}</p>
                <button
                  className="btn primary full"
                  onClick={() => {
                    if (!consent.processing) return fail(["processing"]);
                    setWho(blank);
                    setConsent(initialConsent);
                    go(4);
                  }}
                >
                  <CalendarDays />
                  {b("confirm")}
                </button>
              </>
            )}
            {step === 4 && (
              <>
                <p className="action warning">
                  <Clock3 />
                  {b("pending")}
                </p>
                <div>
                  {b("code")}
                  <h2 className="code">{sample.code}</h2>
                </div>
                {summary}
                <div className="sample">
                  <strong>{b("keep")}</strong>
                  <p>{b("private")}</p>
                </div>
                <Popup
                  className="btn primary"
                  icon={<LockKeyhole />}
                  title={b("manage")}
                  body={t("pop.mine")}
                />
                <div className="actions">
                  <Popup
                    title={b("ics")}
                    icon={<CalendarPlus />}
                    body={t("pop.ics")}
                  />
                  <Popup
                    title={b("directions")}
                    icon={<MapPin />}
                    body={t("pop.directions")}
                  />
                </div>
                <button
                  className="action"
                  onClick={() => {
                    setNeed(-1);
                    setIndex(0);
                    setLang(locale);
                    setDoctor("auto");
                    setTime("");
                    go(0);
                  }}
                >
                  {b("again")}
                </button>
              </>
            )}
          </div>
          <aside className="stack">
            {step === 0 ? (
              <div className="alert-box">
                <CircleAlert />
                <div>
                  <h2>{b("urgent")}</h2>
                  <p>{b("warning")}</p>
                  <p>{b("tooth")}</p>
                  <p className="hint">
                    {b("draft")} · {t("legal")}
                  </p>
                </div>
              </div>
            ) : (
              <div className="panel stack">
                {step <= 2 ? (
                  <>
                    <h2 className="tag">
                      {b(step === 1 ? "selected" : "expected")}
                    </h2>
                    {summary}
                    {step === 2 && (
                      <button className="action" onClick={() => go(1)}>
                        {b("change")}
                      </button>
                    )}
                  </>
                ) : step === 3 ? (
                  <>
                    <h2>{b("after")}</h2>
                    <p>{b("what")}</p>
                  </>
                ) : (
                  <>
                    <h2>{t("brand")}</h2>
                    <p>{t("pending", { field: b("address") })}</p>
                  </>
                )}
              </div>
            )}
            <div className="panel stack">
              <h2>{t("help")}</h2>
              <p>{t("disclaimer")}</p>
              <Chat />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
