"use client";
import { useEffect, useState, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import {
  ArrowLeft,
  FileCheck2,
  Stethoscope,
  MessageCircleQuestion,
  ClipboardList,
  CalendarClock,
  NotebookPen,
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
import { useConsultation } from "./consultation";
import { Times, ReceiptLink, CalendarButton } from "./appointment";
import { BookingCode } from "./appointment-lookup";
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
  conversation,
}: {
  initial: number;
  services?: ServiceChoice[];
  office?: boolean;
  conversation?: {
    id: string;
    locale: Locale;
    mobile?: string;
    onBack: () => void;
  };
}) {
  const t = useTranslations(),
    b = useTranslations("booking"),
    locale = useLocale() as Locale;
  const [step, setStep] = useState(0),
    [need, setNeed] = useState(
      services && !office
        ? services.findIndex((v) => v.choice === initial)
        : initial,
    ),
    [index, setIndex] = useState(0),
    [time, setTime] = useState(""),
    [doctor, setDoctor] = useState("auto");
  const draft = useConsultation();
  const [person, setPerson] = useState({
    ...blank,
    mobile: conversation?.mobile ?? "",
  });
  const who = draft ? { ...person, note: draft.note } : person;
  function setWho(data: typeof blank) {
    setPerson(data);
    draft?.setNote(data.note);
  }
  const [lang, setLang] = useState(conversation?.locale ?? locale),
    [errors, setErrors] = useState<string[]>([]),
    [agreedNote, setAgreedNote] = useState<string>();
  // Chat can replace the note while the review screen stays open.
  const agreed = agreedNote !== undefined && agreedNote === who.note;
  if (agreedNote !== undefined && !agreed) setAgreedNote(undefined);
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
    if (!agreed || saving) return;
    if (!services) {
      setWho(blank);
      draft?.suggest(undefined);
      go(4);
      return;
    }
    if (!selected) return;
    wait(true);
    err("");
    key.current ||= crypto.randomUUID();
    try {
      const data = {
        service: selected.id,
        doctor: !office || doctor === "auto" ? undefined : doctor,
        start,
        person: who,
        locale: lang,
        consent: { processing: agreed } as const,
        key: key.current,
        website: (trap.current?.value ?? "") as "",
      };
      const r = await request<{ receipt: Receipt; token: string }>(
        conversation
          ? { ...data, action: "fromChat", conversation: conversation.id }
          : office
            ? { ...data, action: "add", source }
            : { ...data, action: "create" },
        answer,
      );
      done(r);
      setWho(blank);
      draft?.suggest(undefined);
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
    conversation || !office
      ? t("doctor")
      : doctor === "auto"
        ? b("auto")
        : (selected?.doctors.find((x) => x.id === doctor)?.name ?? t("doctor"));
  function go(s: number) {
    err("");
    ask("");
    setErrors([]);
    setAgreedNote(undefined);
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
    const errorKey =
      key !== "mobile" || !who.mobile.trim()
        ? key
        : who.mobile.trim().startsWith("+")
          ? "internationalMobile"
          : "invalidMobile";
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
            {b("errors." + errorKey)}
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
    <main
      className={office ? "workspace" : "workspace reserve"}
      data-step={step}
      id="main"
    >
      <div className="steps-head">
        <Demo />
        <div className="wrap">
          <div className="between">
            {conversation && (step === 0 || step === 4) ? (
              <button className="action" onClick={conversation.onBack}>
                <ArrowLeft />
                {t("admin.deskChat.back")}
              </button>
            ) : step === 0 || step === 4 ? (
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
                <span key={n} className={n <= step ? "filled" : ""}>
                  {!office && (
                    <span className="progress-label">{b.raw("titles")[n]}</span>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="wrap stage">
        <h1 id="stage" tabIndex={-1}>
          {b.raw("steps")[step]}
        </h1>
        {conversation && (
          <p className="hint">{t("admin.deskChat.permission")}</p>
        )}
        {(!office || conversation) && step < 2 && (
          <p className="with-doctor">
            <Stethoscope />
            {b("withDoctor")} <strong>{t("doctor")}</strong>
          </p>
        )}
        <div className="columns" key={step}>
          <div id="buoc-hien-tai" className="panel stack">
            {draft?.note && step < 2 && (
              <div className="attached-note">
                <NotebookPen />
                <div>
                  <p>{t("consult.attached")}</p>
                  <button className="action" onClick={() => draft.setNote("")}>
                    {t("consult.remove")}
                  </button>
                </div>
              </div>
            )}
            {error && (
              <p role="alert" className="error">
                {c(error)}
              </p>
            )}
            {step === 0 && (
              <>
                {office && !conversation && (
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
                  {needs.map((v, i) => {
                    const n = services?.[i].choice ?? i;
                    const Icon =
                      [MessageCircleQuestion, Stethoscope, ClipboardList][n] ??
                      Stethoscope;
                    return (
                      <label className="row" key={v}>
                        {!office && <Icon aria-hidden />}
                        <input
                          type="radio"
                          id={i === 0 ? "need" : undefined}
                          name="need"
                          required
                          aria-describedby={
                            errors.includes("need")
                              ? "need-error"
                              : !office && b.raw("descriptions")[n]
                                ? "need-detail-" + n
                                : undefined
                          }
                          aria-label={v}
                          checked={need === i}
                          onChange={() => {
                            setNeed(i);
                            if (n !== draft?.suggestion?.choice)
                              draft?.suggest(undefined);
                            setDoctor("auto");
                            setErrors([]);
                          }}
                        />
                        <span>
                          <span>{v}</span>
                          {!office && b.raw("descriptions")[n] && (
                            <small id={"need-detail-" + n}>
                              {b.raw("descriptions")[n]}
                            </small>
                          )}
                        </span>
                        {office && need === i && <Check />}
                      </label>
                    );
                  })}
                </fieldset>
                {errors.length > 0 && (
                  <p className="error" id="need-error" role="alert">
                    {b("needMissing")}
                  </p>
                )}
                {office ? (
                  <p>{b("consult")}</p>
                ) : (
                  <a href="#khan-cap" className="action urgent-link">
                    <CircleAlert />
                    {b("urgent")}
                  </a>
                )}
                <button
                  className="btn primary"
                  onClick={() => (need < 0 ? fail(["need"]) : go(1))}
                >
                  <CalendarClock />
                  {b("pickTime")}
                </button>
              </>
            )}
            {step === 1 && (
              <>
                {office && !conversation && (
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
                )}
                {selected ? (
                  <Times
                    key={doctor}
                    query={{
                      action: office && !conversation ? "staffSlots" : "slots",
                      service: selected.id,
                      doctor: !office || doctor === "auto" ? undefined : doctor,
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
                        note: who.note,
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
                    <NotebookPen />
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
                  <FileCheck2 />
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
                <div className="divider booking-permission">
                  <label className="tick">
                    <input
                      id="processing"
                      type="checkbox"
                      required
                      disabled={saving}
                      checked={agreed}
                      onChange={(e) =>
                        setAgreedNote(e.target.checked ? who.note : undefined)
                      }
                    />
                    <span>
                      {office ? c("staffConsent") : b("processing")}{" "}
                      <span aria-hidden="true">*</span>
                    </span>
                  </label>
                  <Popup
                    title={t("policy")}
                    body={t("pop.policy")}
                    icon={<LockKeyhole aria-hidden />}
                  >
                    <p className="hint">{t("pop.policyDraft")}</p>
                  </Popup>
                </div>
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
                  className="btn primary full send-booking"
                  disabled={!agreed || saving}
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
                {result ? (
                  <BookingCode code={result.receipt.code} />
                ) : (
                  <div>
                    {b("code")}
                    <h2 className="code">{sample.code}</h2>
                    <p className="hint">{t("lookup.sample")}</p>
                  </div>
                )}
                {summary}
                {result ? (
                  <ReceiptLink token={result.token} />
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
                      body={t("lookup.sample")}
                    />
                  </>
                )}
                <div className="actions full divider">
                  {result ? (
                    <CalendarButton a={result.receipt} />
                  ) : (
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
                  <button
                    className="action"
                    onClick={() => {
                      done(undefined);
                      setNeed(-1);
                      draft?.suggest(undefined);
                      setIndex(0);
                      setLang(conversation?.locale ?? locale);
                      setDoctor("auto");
                      setTime("");
                      go(0);
                    }}
                  >
                    {b("again")}
                  </button>
                </div>
              </>
            )}
          </div>
          <aside className="stack">
            {step === 0 ? (
              <div className="alert-box" id="khan-cap" tabIndex={-1}>
                <CircleAlert />
                <div>
                  <h2>{b("urgent")}</h2>
                  <p>{b("warning")}</p>
                  <p>{b("tooth")}</p>
                  <p className="hint">{b("draft")}</p>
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
            {!office && (
              <div className="panel ask-first stack">
                <h2>
                  {draft?.suggestion && draft.suggestion.choice !== 0
                    ? t("consult.topic", {
                        topic: draft.suggestion.name.toLocaleLowerCase("vi"),
                      })
                    : t("consult.chatLead")}
                </h2>
                <p>{draft?.suggestion?.ask ?? b("tip")}</p>
                <Chat />
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
