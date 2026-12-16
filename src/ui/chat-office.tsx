"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  BookOpen,
  CalendarPlus,
  Check,
  Inbox as Tray,
  Link2,
  LockKeyhole,
  MessageCircleMore,
  PhoneCall,
  Send,
  Tag as Label,
  X,
} from "lucide-react";
import {
  unread,
  waiting,
  shortId,
  tags,
  topics,
  type Inbox,
  type Row,
  type StaffView,
  type ChatCommand,
  type Tag,
  type Payload,
  type Duty,
} from "@/chat/contracts";
import { labels, flags, language, locales, type Locale } from "@/i18n/locales";
import { type ServiceChoice, when } from "@/booking/rules";
import { chatRequest, useOutbox } from "./chat-client";
import { ChatSettings } from "./chat-settings";
import { ChatLog } from "./chat-log";
import { OutboxNotice } from "./chat-controls";
import { issue } from "./api-calendar";
import Booking from "./booking";

function Lang({ code }: { code: Locale }) {
  return (
    <span className="flag" lang={language[code]}>
      <Image
        src={"/" + flags[code] + ".svg"}
        alt=""
        unoptimized
        width={23}
        height={17}
      />
      {labels[code].lang}
    </span>
  );
}
type Draft = {
  reply: string;
  note: string;
  private: boolean;
  link?: Payload["link"];
};
const blank = { reply: "", note: "", private: false };
function Reply({
  row,
  duty,
  draft,
  save,
}: {
  row: Row;
  duty: Duty;
  draft: Draft;
  save: (draft: Draft) => void;
}) {
  const a = useTranslations("admin.deskChat"),
    t = useTranslations(),
    l = useTranslations("live");
  const [menu, toggle] = useState(""),
    [lang, choose] = useState(row.locale);
  const box = useOutbox();
  const field = draft.private ? "note" : "reply";
  const text = draft[field],
    link = draft.private ? undefined : draft.link;
  const canSend = !box.held && (!!text.trim() || !!link);
  const options = topics.filter((k) => duty.answers[k]?.[lang]);
  const ref = useRef<HTMLTextAreaElement>(null);
  function send() {
    if (!canSend) return;
    const post = { id: row.id, key: crypto.randomUUID(), text };
    box.send(
      draft.private
        ? { ...post, action: "note" }
        : { ...post, action: "reply", link },
      () => {
        save(
          draft.private
            ? { ...draft, note: "" }
            : { ...draft, reply: "", link: undefined },
        );
        toggle("");
      },
    );
  }
  function linkName(key: NonNullable<Payload["link"]>) {
    return key === "call" ? a("sendCall") : t("links." + key);
  }
  return (
    <div className="staff-write" data-note={draft.private}>
      <fieldset disabled={box.held}>
        <div className="reply-tools">
          <button
            className="action"
            aria-pressed={!draft.private}
            onClick={() => save({ ...draft, private: false })}
          >
            <MessageCircleMore />
            {a("reply")}
          </button>
          <button
            className="action"
            aria-pressed={draft.private}
            onClick={() => {
              toggle("");
              save({ ...draft, private: true });
            }}
          >
            <LockKeyhole />
            {a("note")}
          </button>
          {!draft.private && (
            <>
              <button
                className="icon"
                aria-label={a("templates")}
                title={a("templates")}
                aria-expanded={menu === "templates"}
                onClick={() => toggle(menu === "templates" ? "" : "templates")}
              >
                <BookOpen />
              </button>
              <button
                className="icon"
                title={a("link")}
                aria-label={a("link")}
                aria-expanded={menu === "link"}
                onClick={() => toggle(menu === "link" ? "" : "link")}
              >
                <Link2 />
              </button>
            </>
          )}
        </div>
        {draft.private && <p className="private-tag">{a("noteHint")}</p>}
        {menu === "templates" && (
          <div className="reply-chips">
            <select
              className="field"
              aria-label={a("lang")}
              value={lang}
              onChange={(e) => choose(e.target.value as Locale)}
            >
              {locales.map((k) => (
                <option key={k} value={k}>
                  {labels[k].lang}
                </option>
              ))}
            </select>
            <p className="hint">
              {a(options.length ? "templateInfo" : "noTemplate")}
            </p>
            {options.map((k) => (
              <button
                key={k}
                onClick={() => {
                  save({
                    ...draft,
                    reply: [text, duty.answers[k]?.[lang]]
                      .filter(Boolean)
                      .join(" ")
                      .slice(0, 1500),
                    link: k === "call" ? "call" : draft.link,
                  });
                  toggle("");
                  ref.current?.focus();
                }}
              >
                {l("topics." + k)}
              </button>
            ))}
          </div>
        )}
        {menu === "link" && (
          <div className="reply-chips">
            {(["dich-vu", "bang-gia", "call"] as const).map((k) => (
              <button
                key={k}
                onClick={() => {
                  save({ ...draft, link: k });
                  toggle("");
                }}
              >
                {linkName(k)}
              </button>
            ))}
          </div>
        )}
        {link && (
          <button
            className="action"
            title={a("remove")}
            onClick={() => save({ ...draft, link: undefined })}
          >
            <Link2 />
            {linkName(link)}
            <X />
          </button>
        )}
        <div className="chat-compose">
          <textarea
            ref={ref}
            rows={2}
            aria-label={a(field)}
            value={text}
            placeholder={a(draft.private ? "note" : "write")}
            autoComplete="off"
            maxLength={1500}
            spellCheck={false}
            onChange={(e) => save({ ...draft, [field]: e.target.value })}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing &&
                window.matchMedia("(pointer:fine)").matches
              ) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button
            className="icon send-chat"
            aria-label={draft.private ? a("saveNote") : l("send")}
            title={draft.private ? a("saveNote") : l("send")}
            disabled={!canSend}
            onClick={send}
          >
            {draft.private ? <LockKeyhole /> : <Send />}
          </button>
        </div>
      </fieldset>
      <OutboxNotice box={box} />
    </div>
  );
}
function Thread({
  row,
  duty,
  back,
  book,
  draft,
  save,
}: {
  row: Row;
  duty: Duty;
  back: () => void;
  book: (mobile?: string) => void;
  draft: Draft;
  save: (draft: Draft) => void;
}) {
  const a = useTranslations("admin.deskChat"),
    l = useTranslations("live");
  const [data, set] = useState<StaffView>(),
    [error, fail] = useState(""),
    [attempt, retry] = useState(0);
  const { id, guest, read, updated } = row;
  useEffect(() => {
    let active = true;
    function load() {
      if (document.hidden) return;
      chatRequest<StaffView>({ action: "thread", id })
        .then(async (d) => {
          if (!active) return;
          set(d);
          fail("");
          if (
            guest > read &&
            !document.hidden &&
            d.lines.some((x) => x.at === guest)
          )
            await chatRequest({ action: "read", id, through: guest });
        })
        .catch((e) => {
          if (active) {
            fail(issue(e));
            if (issue(e) === "denied") set(undefined);
          }
        });
    }
    load();
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", load);
    };
  }, [id, updated, attempt, guest, read]);
  async function act(cmd: ChatCommand) {
    try {
      fail("");
      await chatRequest(cmd);
    } catch (e) {
      fail(issue(e));
    }
  }
  const minutes = Math.floor((row.first - row.created) / 60000);
  return (
    <section className="chat-work">
      <div className="thread-head">
        <button
          className="icon thread-back"
          aria-label={a("back")}
          onClick={back}
        >
          <ArrowLeft />
        </button>
        <div>
          <h2>{a("customer", { id: shortId(id) })}</h2>
          <Lang code={row.locale} />
        </div>
        {!row.closed && (
          <button
            className="btn primary"
            onClick={() => book(data?.callback?.mobile)}
            disabled={!data}
          >
            <CalendarPlus />
            {a("start")}
          </button>
        )}
      </div>
      <div className="thread-info">
        <label>
          <Label />
          <select
            aria-label={a("label")}
            value={row.tag}
            onChange={(e) =>
              act({ action: "label", id, tag: e.target.value as Tag })
            }
          >
            {tags.map((k, i) => (
              <option key={k} value={k}>
                {a.raw("labels")[i]}
              </option>
            ))}
          </select>
        </label>
        {!!row.first && (
          <span>{minutes ? a("first", { n: minutes }) : a("just")}</span>
        )}
        <button
          className="action"
          onClick={() => act({ action: "close", id, closed: !row.closed })}
        >
          {a(row.closed ? "reopen" : "close")}
        </button>
      </div>
      {data?.callback && (
        <div className="call-due">
          <a className="action" href={"tel:" + data.callback.mobile}>
            <PhoneCall />
            {data.callback.mobile}
          </a>
          <span>{when(data.callback.at)}</span>
          <button
            className="action"
            onClick={() => act({ action: "called", at: row.due, id })}
          >
            <Check />
            {a("called")}
          </button>
        </div>
      )}
      {error && (
        <div role="alert" className="chat-retry">
          {l(error)}
          <button className="action" onClick={() => retry(attempt + 1)}>
            {l("retry")}
          </button>
        </div>
      )}
      {data ? (
        <>
          <ChatLog page={data} staffId={id} />
          {row.closed ? (
            <p className="chat-time">{a("closedInfo")}</p>
          ) : (
            <Reply row={row} duty={duty} draft={draft} save={save} />
          )}
        </>
      ) : (
        !error && <p role="status">{l("connecting")}</p>
      )}
    </section>
  );
}
const groups = ["all", "waiting", "unread", "callback", "closed"] as const;
export function Office({
  data,
  error,
  owner,
  services,
}: {
  data?: Inbox;
  error: string;
  owner: boolean;
  services: ServiceChoice[];
}) {
  const a = useTranslations("admin.deskChat"),
    t = useTranslations();
  const [id, select] = useState(""),
    [filter, change] = useState<(typeof groups)[number]>("all"),
    [tag, label] = useState("*");
  const [drafts, store] = useState<Record<string, Draft>>({});
  const [booking, book] = useState<{
    id: string;
    locale: Locale;
    mobile?: string;
  }>();
  const rows = data?.rows ?? [],
    row = rows.find((r) => r.id === id);
  const list = rows.filter(
    (r) =>
      (tag === "*" || r.tag === tag) &&
      (filter === "closed"
        ? r.closed
        : filter === "unread"
          ? unread(r)
          : filter === "callback"
            ? !!r.due
            : filter === "waiting"
              ? waiting(r)
              : !r.closed),
  );
  const first = rows.filter((r) => r.first);
  const average = first.length
    ? Math.round(
        first.reduce((sum, r) => sum + r.first - r.created, 0) /
          first.length /
          60000,
      )
    : null;
  const shell = useRef<HTMLDivElement>(null);
  if (booking && data)
    return (
      <Booking
        office
        services={services}
        initial={-1}
        conversation={{
          ...booking,
          onBack: () => {
            book(undefined);
            window.scrollTo(0, 0);
          },
        }}
      />
    );
  return (
    <main id="main" className="chat-office">
      <div className="wrap">
        <div className="chat-toolbar">
          <h1>{t("admin.inbox")}</h1>
          {data && (
            <>
              <ChatSettings duty={data.duty} />
              {owner && <ChatSettings review duty={data.duty} />}
            </>
          )}
        </div>
        {error && <p role="status">{t("live." + error)}</p>}
        {data && (
          <div ref={shell} className="chat-grid" data-selected={!!row}>
            <aside className="thread-list" aria-label={a("threads")}>
              <div className="thread-filters">
                <select
                  aria-label={a("threads")}
                  value={filter}
                  onChange={(e) => change(e.target.value as typeof filter)}
                >
                  {groups.map((k) => (
                    <option key={k} value={k}>
                      {a(k)}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={a("filter")}
                  value={tag}
                  onChange={(e) => label(e.target.value)}
                >
                  <option value="*">{a("any")}</option>
                  {tags.map((k, i) => (
                    <option value={k} key={k}>
                      {a.raw("labels")[i]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="threads">
                {!list.length && <p className="hint">{a("empty")}</p>}
                {list.map((r) => (
                  <button
                    className="thread"
                    data-id={r.id}
                    key={r.id}
                    aria-pressed={id === r.id}
                    onClick={() => {
                      select(r.id);
                      requestAnimationFrame(() => {
                        const head =
                          shell.current?.querySelector<HTMLButtonElement>(
                            ".thread-back",
                          );
                        if (head?.offsetHeight) {
                          shell.current?.scrollIntoView();
                          head.focus({ preventScroll: true });
                        }
                      });
                    }}
                  >
                    <span className="thread-name">
                      {unread(r) && (
                        <span
                          className="chat-unread"
                          aria-label={a("unread")}
                        />
                      )}
                      {a("customer", { id: shortId(r.id) })}
                      <Lang code={r.locale} />
                    </span>
                    <span className="thread-state" data-waiting={waiting(r)}>
                      {a(
                        r.closed
                          ? "closed"
                          : waiting(r)
                            ? "waiting"
                            : "answered",
                      )}{" "}
                      · {when(Math.max(r.guest, r.reply))}
                    </span>
                    {r.tag && (
                      <span className="thread-tag">
                        {a.raw("labels")[tags.indexOf(r.tag)]}
                      </span>
                    )}
                    {!!r.due && (
                      <span className="next-call">
                        <PhoneCall />
                        {a("due")} · {when(r.due)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="thread-stats">
                <b>{a("count", { n: rows.filter(waiting).length })}</b>
                {average !== null && (
                  <p>
                    {a("avg")} · {a("minutes", { n: average })}
                  </p>
                )}
              </div>
            </aside>
            {row ? (
              <Thread
                key={id}
                row={row}
                duty={data.duty}
                draft={drafts[id] ?? blank}
                save={(value) => store((prev) => ({ ...prev, [id]: value }))}
                back={() => {
                  select("");
                  requestAnimationFrame(() =>
                    shell.current
                      ?.querySelector<HTMLButtonElement>(
                        '[data-id="' + id + '"]',
                      )
                      ?.focus(),
                  );
                }}
                book={(mobile) => {
                  book({ id, locale: row.locale, mobile });
                  window.scrollTo(0, 0);
                }}
              />
            ) : (
              <div className="chat-empty">
                <Tray />
                <h2>{a("select")}</h2>
                <p>{a("lead")}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
