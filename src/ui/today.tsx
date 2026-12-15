"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import * as Menu from "@radix-ui/react-dropdown-menu";
import {
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  MessageCircle,
  Phone,
  Copy,
} from "lucide-react";
import { Demo, Logo, Popup } from "./shared";
import { labels } from "@/i18n/locales";
import { sample } from "./demo";

export default function Today({ empty }: { empty: boolean }) {
  const t = useTranslations(),
    a = useTranslations("admin");
  const [state, set] = useState(0),
    [duty, change] = useState(0),
    [copied, copy] = useState("");
  const metrics = a.raw("metrics") as string[],
    duties = a.raw("duty") as string[];
  const name = t("booking.example"),
    text = a("text", { date: sample.date, time: sample.first });
  const call = <Popup title={t("phone")} icon={<Phone />} body={a("mock")} />;
  const schedule = (
    <>
      <div className="schedule">
        <strong>{sample.first}</strong>
        <div>
          {name}
          <p className="hint">{a("type")}</p>
        </div>
        <span className={state ? "success" : "warning"}>
          {a(state ? "status" : "pending")}
        </span>
      </div>
      <div className="schedule">
        <strong>{sample.second}</strong>
        <div>
          {a("second")}
          <p className="hint">{a("other")}</p>
        </div>
        <span className="success">{a("status")}</span>
      </div>
    </>
  );
  return (
    <>
      <header className="admin-head">
        <a href="#main" className="skip">
          {t("skip")}
        </a>
        <div className="wrap bar">
          <Logo />
          <nav aria-label={t("nav")}>
            <a href="#main" aria-current="page">
              {t("today")}
            </a>
            <a href="#schedule">{a("schedule")}</a>
            <a href={empty ? "#inbox" : "#message"}>{a("inbox")}</a>
            <Popup title={a("customers")} body={a("mock")} />
          </nav>
          <Menu.Root modal={false}>
            <Menu.Trigger
              className="action duty"
              aria-label={a("onDuty") + " · " + duties[duty]}
            >
              <span className="wide">{duties[duty]}</span>
              <span className="small">{a.raw("labels")[duty]}</span>
              <ChevronDown />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content className="sheet" align="end" sideOffset={4}>
                <Menu.Label>{a("onDuty")}</Menu.Label>
                <Menu.RadioGroup
                  value={String(duty)}
                  onValueChange={(v) => change(Number(v))}
                >
                  {duties.map((v, i) => (
                    <Menu.RadioItem
                      key={v}
                      value={String(i)}
                      className="choice"
                    >
                      {v}
                      <Menu.ItemIndicator>
                        <Check />
                      </Menu.ItemIndicator>
                    </Menu.RadioItem>
                  ))}
                </Menu.RadioGroup>
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
        </div>
        <nav className="wrap tabs" aria-label={t("nav")}>
          <a aria-current="page" className="action" href="#main">
            {t("today")}
          </a>
          <a className="action" href={empty ? "#inbox" : "#message"}>
            {a("inbox")}
          </a>
        </nav>
        <Demo />
      </header>
      <main id="main" className="workspace admin">
        <div className="wrap stage">
          <div className="between">
            <h1>{t("today")}</h1>
            <p className="hint">{a("sample", { date: sample.date })}</p>
          </div>
          <dl className="metrics">
            {metrics.map((m, i) => (
              <div key={m}>
                <dt>{m}</dt>
                <dd>{empty ? 0 : [state ? 0 : 1, 1, 2, 1][i]}</dd>
              </div>
            ))}
          </dl>
          <div className="columns">
            <div className="stack" id="inbox">
              {empty ? (
                <section className="panel stack empty">
                  <CircleCheck />
                  <h2>{a("nomore")}</h2>
                  <p>{a("empty")}</p>
                </section>
              ) : (
                <>
                  <section className="panel stack">
                    <div className="between">
                      <h2>{a.raw("titles")[state]}</h2>
                      <span className="badge">{sample.code}</span>
                    </div>
                    <div
                      role="status"
                      className={state ? "alert-box success" : "alert-box"}
                    >
                      {state ? <CircleCheck /> : <CircleAlert />}
                      <div>
                        <strong>{a(state ? "status" : "overdue")}</strong>
                        <p>{a.raw("hints")[state]}</p>
                      </div>
                    </div>
                    <div className="divider">
                      <h3>
                        {sample.first} · {name}
                      </h3>
                      <p>
                        {a("type")} · {a("chair")}
                      </p>
                      <p className="hint">
                        {t("booking.dentist")} {t("doctor")} · {labels.vi.lang}
                      </p>
                    </div>
                    <div className="actions">
                      {state < 2 ? (
                        <button
                          className="btn primary"
                          onClick={() => set(state + 1)}
                        >
                          <Check />
                          {a(state ? "mark" : "confirm")}
                        </button>
                      ) : (
                        <button
                          className="action"
                          onClick={() => {
                            copy("");
                            set(0);
                          }}
                        >
                          {a("reset")}
                        </button>
                      )}
                      {state === 0 && (
                        <>
                          <Popup title={t("booking.change")} body={a("mock")} />
                          <Popup title={a("reject")} body={a("mock")} />
                        </>
                      )}
                      {state === 1 && (
                        <>
                          {call}
                          <button
                            className="action"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(text);
                                copy("copied");
                              } catch {
                                copy("copyFail");
                              }
                            }}
                          >
                            <Copy />
                            {a("copy")}
                          </button>
                        </>
                      )}
                    </div>
                    {state === 1 && copied && (
                      <p role="status">
                        {a(copied)}
                        {copied === "copyFail" && text}
                      </p>
                    )}
                  </section>
                  <section className="panel stack" id="message">
                    <div className="between">
                      <h2>{a("unread")}</h2>
                      <time>{sample.received}</time>
                    </div>
                    <p>{a("message")}</p>
                    <Popup
                      className="btn"
                      icon={<MessageCircle />}
                      title={a("open")}
                      body={a("message")}
                    >
                      <p className="hint">{a("preview")}</p>
                    </Popup>
                  </section>
                </>
              )}
            </div>
            <div className="stack">
              <section className="panel stack" id="schedule">
                <div className="between">
                  <h2>{metrics[2]}</h2>
                  {!empty && (
                    <Popup title={a("view")} body={a("preview")}>
                      {schedule}
                    </Popup>
                  )}
                </div>
                {empty ? <p>{a("noSchedule")}</p> : schedule}
              </section>
              {!empty && (
                <section className="panel stack">
                  <h2>{metrics[3]}</h2>
                  <div className="between divider">
                    <div>
                      <strong>{a("third")}</strong>
                      <p className="hint">{a("recall")}</p>
                    </div>
                    {call}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
