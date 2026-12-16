"use client";
import { useEffect, useState, useRef } from "react";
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
import { Times, ReceiptLink } from "./appointment";
import { request, issue, RequestError } from "./api-calendar";
import { when, type Receipt, type ServiceChoice } from "@/booking/rules";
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

export default function Booking({
  initial,
  services,
  office = false,
}: {
  initial: number;
  services?: ServiceChoice[];
  office?: boolean;
}) {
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
  const c = useTranslations("calendar"),
    [start, setStart] = useState(0),
    [saving, wait] = useState(false),
    [error, err] = useState(""),
    [result, done] = useState<{ receipt: Receipt; token: string }>(),
    [question, ask] = useState(""),
    [answer, solve] = useState(""),
    [source, via] = useState<"PHONE" | "WALK_IN">("PHONE");
  const key = useRef(""),
    trap = useRef<HTMLInputElement>(null);
  const needs = services
    ? services.map((x) => x.name)
    : (b.raw("needs") as string[]);
  const selected = services?.[need];
  async function submit() {
    if (!consent.processing) return fail(["processing"]);
    if (!services) {
      setWho(blank);
      setConsent(initialConsent);
      go(4);
      return;
    }
    if (!selected || saving) return;
    wait(true);
    err("");
    key.current ||= crypto.randomUUID();
    try {
      const data = {
        service: selected.id,
        doctor: doctor === "auto" ? undefined : doctor,
        start,
        person: who,
        locale: lang,
        consent: { ...consent, processing: true as const },
        key: key.current,
        website: (trap.current?.value ?? "") as "",
      };
      const r = await request<{ receipt: Receipt; token: string }>(
        office
          ? { ...data, action: "add", source }
          : { ...data, action: "create" },
        answer,
      );
      done(r);
      setWho(blank);
      setConsent(initialConsent);
      key.current = "";
      go(4);
    } catch (e) {
      if (e instanceof RequestError && e.question) {
        ask(e.question);
        solve("");
      }
      if (issue(e) === "gone") {
        go(1);
        key.current = "";
      }
      err(issue(e));
    } finally {
      wait(false);
    }
  }
  const doctorName =
    doctor === "auto"
      ? b("auto")
      : (selected?.doctors.find((x) => x.id === doctor)?.name ?? t("doctor"));
  function go(s: number) {
    err("");
    ask("");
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
            {services
              ? when(start)
              : time +
                " · " +
                (21 + Math.floor(index / 4) * 7 + (index % 4)) +
                "/12/2026"}
          </dd>
        </>
      )}
      <dt>{b("dentist")}</dt>
      <dd>{step === 4 && result ? result.receipt.doctor : doctorName}</dd>
    </dl>
  );
  return (
    <main className="workspace" id="main">
      <div className="steps-head">
        <Demo />
        <div className="wrap">
          <div className="between">
            {step === 0 || step === 4 ? (
              <Link
                className="action"
                href={office ? "/quan-tri" : "/" + locale}
              >
                <ArrowLeft />
                {office ? c("desk") : t("home")}
              </Link>
            ) : (
              <button
                className="action"
                disabled={saving}
                onClick={() => go(step - 1)}
              >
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
            {error && (
              <p role="alert" className="error">
                {c(error)}
              </p>
            )}
            {step === 0 && (
              <>
                {office && (
                  <label className="full">
                    {c("source")}
                    <select
                      className="field"
                      value={source}
                      onChange={(e) =>
                        via(e.target.value === "PHONE" ? "PHONE" : "WALK_IN")
                      }
                    >
                      <option value="PHONE">{c("PHONE")}</option>
                      <option value="WALK_IN">{c("WALK_IN")}</option>
                    </select>
                  </label>
                )}
                {!needs.length && <p role="status">{c("unready")}</p>}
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
                          setDoctor("auto");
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
                    {selected ? (
                      selected.doctors.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name}
                        </option>
                      ))
                    ) : (
                      <option value="owner">{t("doctor")}</option>
                    )}
                  </select>
                </label>
                {selected ? (
                  <Times
                    key={doctor}
                    query={{
                      action: "slots",
                      service: selected.id,
                      doctor: doctor === "auto" ? undefined : doctor,
                    }}
                    pick={(t) => {
                      setStart(t);
                      go(2);
                    }}
                  />
                ) : (
                  <Slots
                    index={index}
                    select={setIndex}
                    pick={(s, i) => {
                      setTime(s);
                      setIndex(i);
                      go(2);
                    }}
                  />
                )}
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
                        mobile: services
                          ? "000" +
                            String(
                              crypto.getRandomValues(new Uint32Array(1))[0] %
                                10000000,
                            ).padStart(7, "0")
                          : sample.phone,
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
                            setWho({
                              ...who,
                              [k]: e.target.checked,
                              ...(!e.target.checked
                                ? { child: false, guardian: "", relation: "" }
                                : {}),
                            });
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
                  <p>{office ? c("staffConsent") : b("necessary")}</p>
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
                <label className="trap" aria-hidden="true">
                  {c("website")}
                  <input ref={trap} tabIndex={-1} autoComplete="off" />
                </label>
                {question && (
                  <label>
                    {c("puzzle")} · {question}
                    <input
                      className="field"
                      inputMode="numeric"
                      maxLength={2}
                      value={answer}
                      onChange={(e) => solve(e.target.value)}
                    />
                  </label>
                )}
                <button
                  className="btn primary full"
                  disabled={saving}
                  onClick={submit}
                >
                  <CalendarDays />
                  {saving ? c("send") : b("confirm")}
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
                  <h2 className="code">
                    {result?.receipt.code ?? sample.code}
                  </h2>
                </div>
                {summary}
                {result ? (
                  <ReceiptLink a={result.receipt} token={result.token} />
                ) : (
                  <>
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
                  </>
                )}
                <div className="actions">
                  {!result && (
                    <Popup
                      title={b("ics")}
                      icon={<CalendarPlus />}
                      body={t("pop.ics")}
                    />
                  )}
                  <Popup
                    title={b("directions")}
                    icon={<MapPin />}
                    body={t("pop.directions")}
                  />
                </div>
                <button
                  className="action"
                  onClick={() => {
                    done(undefined);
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
              {!office && <Chat />}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
