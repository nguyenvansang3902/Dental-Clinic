"use client";
import { useImperativeHandle } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  CalendarDays,
  Copy,
  Check,
  MessageCircleMore,
  NotebookPen,
  X,
  Send,
  PhoneCall,
  ImagePlus,
  Wallet,
  Clock,
  MapPin,
  HeartPulse,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  createContext,
  useContext,
  useState,
  useRef,
  type ReactNode,
} from "react";

import Image from "next/image";
import { chatTopics, OutboxNotice } from "./chat-controls";
import { useStream, useOutbox } from "./chat-client";
import { ChatLog } from "./chat-log";
import { contact } from "./demo";
import { when } from "@/booking/rules";
import type { Locale } from "@/i18n/locales";
import {
  policyVersion,
  maxPhoto,
  checkCallback,
  type Send as Post,
  type GuestView,
  type Topic,
} from "@/chat/contracts";
import type primary from "@/i18n/original.json";
export type Suggestion = (typeof primary.guide.topics)[number];
type Consultation = {
  quote: { current: ((message: string) => void) | null };
  note: string;
  setNote: (text: string) => void;
  suggestion?: Suggestion;
  suggest: (s?: Suggestion) => void;
};
const Draft = createContext<Consultation | null>(null);
export const useConsultation = () => useContext(Draft);

// One in-memory handoff across routes. A reload or leaving the booking clears the note.
export function ConsultationProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const quote = useRef<((message: string) => void) | null>(null);
  const [from, setFrom] = useState(path);
  const [note, setNote] = useState("");
  const [suggestion, suggest] = useState<Suggestion>();
  if (from !== path) {
    setFrom(path);
    if (!path.endsWith("/dat-lich")) suggest(undefined);
    if (from.endsWith("/dat-lich")) setNote("");
  }
  return (
    <Draft.Provider value={{ quote, note, setNote, suggestion, suggest }}>
      {children}
    </Draft.Provider>
  );
}

function ChatVisit({
  visit,
}: {
  visit: NonNullable<GuestView["appointment"]>;
}) {
  const t = useTranslations(),
    [state, set] = useState("copy");
  async function copy() {
    try {
      await navigator.clipboard.writeText(visit.code);
      set("copied");
    } catch {
      set("manual");
    }
  }
  return (
    <div className="chat-visit">
      <CalendarDays />
      <div>
        <strong>{visit.code}</strong> · {t("calendar." + visit.status)}
        <br />
        {when(visit.start)}
        {state === "manual" && <p>{t("lookup.manual")}</p>}
      </div>
      <button
        className="icon"
        aria-label={t("lookup." + (state === "copied" ? "copied" : "copy"))}
        title={t("lookup.copy")}
        onClick={copy}
      >
        {state === "copied" ? <Check /> : <Copy />}
      </button>
    </div>
  );
}
function revealPhone(el: HTMLInputElement | null) {
  if (el) el.scrollIntoView({ block: "center" });
}
export function Chat({
  quick = false,
  prompt,
}: {
  quick?: boolean;
  prompt?: string;
}) {
  const t = useTranslations(),
    c = useTranslations("consult"),
    locale = useLocale();
  const path = usePathname(),
    router = useRouter(),
    booking = path.endsWith("/dat-lich");
  const params = useSearchParams();
  // The packaged preview has no live chat API. Keep the handoff to booking local.
  const offlinePreview =
    process.env.NODE_ENV !== "development" ||
    (booking && params.get("mau") === "gd2");
  const context = useConsultation();
  const [open, setOpen] = useState(false);
  const currentTopic = context?.suggestion;
  const initial = context?.note || currentTopic?.question || prompt || "";
  const [draft, setDraft] = useState<{ source: string; text: string }>();
  const text = draft?.source === initial ? draft.text : initial;
  const edit = (text: string) => setDraft({ source: initial, text });

  const l = useTranslations("live");
  const [active, activate] = useState(false);
  const { data, error } = useStream<GuestView>(
    active && !offlinePreview ? locale : "",
  );
  const box = useOutbox(),
    input = useRef<HTMLInputElement>(null);
  const [photo, image] = useState<Post["photo"]>(),
    [warning, warn] = useState(""),
    [reading, read] = useState(false);
  const [calling, call] = useState(false),
    [number, phone] = useState(""),
    [time, pick] = useState("");
  const [topic, choose] = useState<Topic>();
  const [seen, mark] = useState("");
  const last = data?.lines.at(-1);
  const hasNews = last?.sender === "clinic" && last.id !== seen && !open;
  const hasText = !!text.trim();
  const started = !!data?.started;
  const ok =
    !offlinePreview &&
    !box.held &&
    !reading &&
    !!data &&
    !data.closed &&
    (hasText || !!photo || calling);
  const quote = context?.quote;
  useImperativeHandle(
    quick ? quote : null,
    () => (message: string) => {
      if (box.held) return;
      activate(true);
      choose(undefined);
      setDraft({ source: initial, text: message });
      call(true);
      warn("");
      setOpen(true);
    },
    [box.held, initial],
  );
  const at = Date.parse(time + ":00+07:00");
  const mode = data?.mode;
  const answer = topic && data?.answers[topic];
  const requests = c.raw("requests") as string[];
  const icons = {
    pain: HeartPulse,
    price: Wallet,
    hours: Clock,
    address: MapPin,
    book: CalendarDays,
  };
  function proceed() {
    const selection = currentTopic?.choice;
    if (hasText) context?.setNote(text.trim().replace(/[\r\n]+/g, " "));
    setOpen(false);
    if (!booking) {
      context?.suggest(currentTopic);
      router.push(
        "/" +
          locale +
          "/dat-lich" +
          (selection === undefined ? "" : "?chon=" + selection),
      );
    }
  }
  function upload(file?: File) {
    if (!file) return;
    warn("");
    if (
      file.size > maxPhoto ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      warn(l("image"));
      return;
    }
    const reader = new FileReader();
    read(true);
    reader.onload = () =>
      image({
        data: String(reader.result).split(",")[1],
        type: file.type as NonNullable<Post["photo"]>["type"],
      });
    reader.onerror = () => warn(l("image"));
    reader.onloadend = () => read(false);
    reader.readAsDataURL(file);
  }
  function send() {
    if (!ok) return;
    warn("");
    const mobile = contact.shape.mobile.safeParse(number);
    if (calling && !mobile.success) {
      warn(t("booking.errors." + (number.trim() ? "invalidMobile" : "mobile")));
      return;
    }
    if (calling && !checkCallback(at)) {
      warn(l("date"));
      return;
    }
    box.send(
      {
        action: "send",
        key: crypto.randomUUID(),
        locale: locale as Locale,
        notice: policyVersion,
        text: text.trim(),
        photo,
        call: calling ? { mobile: number, at } : undefined,
      },
      () => {
        edit("");
        call(false);
        phone("");
        pick("");
        image(undefined);
        choose(undefined);
      },
    );
  }
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(show) => {
        if (show) {
          activate(true);
          if (booking && !box.held) setDraft(undefined);
        } else mark(last?.id ?? "");
        setOpen(show);
      }}
    >
      <Dialog.Trigger className="btn chat-trigger">
        <MessageCircleMore aria-hidden />
        {quick ? (
          <>
            <span className="mini-chat">{t("shortChat")}</span>
            <span className="full-chat">{t("chat")}</span>
          </>
        ) : (
          t("chat")
        )}
        {hasNews && <i title={l("new")} />}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil chat-veil" />
        <Dialog.Content
          className="chat-window"
          lang="vi"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            if (e.currentTarget instanceof HTMLElement) e.currentTarget.focus();
          }}
        >
          <div className="chat-top">
            <div className="chat-brand">
              <svg
                aria-hidden="true"
                viewBox="0 0 40 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.35"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M25 11C19 8 15 2 9 4C2 6 3 14 5 20L10 34Q12 39 15 34C19 28 21 28 25 34Q28 39 30 34L35 19C40 3 28 0 20 7" />
              </svg>
            </div>
            <div>
              <Dialog.Title>
                <span className="sr-only">{t("chat")} · </span>
                {t("brand")}
              </Dialog.Title>
              <Dialog.Description
                role="status"
                className="chat-shift"
                data-mode={error ? "" : mode}
              >
                <i />
                {offlinePreview
                  ? process.env.NODE_ENV !== "development"
                    ? l("unavailable")
                    : c("prompt")
                  : l(error || mode || "connecting")}
              </Dialog.Description>
            </div>
            <Dialog.Close className="icon" aria-label={t("close")}>
              <X />
            </Dialog.Close>
          </div>
          {!error && mode && (
            <div className="chat-time">
              {data.reply ||
                l(
                  mode === "ready"
                    ? "online"
                    : mode === "treating"
                      ? "after"
                      : "later",
                )}
            </div>
          )}
          {data?.appointment && (
            <ChatVisit key={data.appointment.code} visit={data.appointment} />
          )}
          {started && data ? (
            <ChatLog
              page={data}
              onCall={() => call(true)}
              onLink={() => setOpen(false)}
            />
          ) : calling ? (
            <div className="chat-welcome">
              <h3>{l("requestCall")}</h3>
            </div>
          ) : (
            <div className="chat-welcome">
              <h3>{l("intro")}</h3>
              <p>{l("anon")}</p>
              <div className="chat-topics" role="group" aria-label={c("draft")}>
                {chatTopics.map((k) => {
                  const Icon = icons[k];
                  return (
                    <button
                      type="button"
                      disabled={box.held}
                      aria-pressed={topic === k}
                      key={k}
                      onClick={() => {
                        choose(k);
                        edit(
                          k === "price"
                            ? requests[1]
                            : k === "pain"
                              ? requests[0]
                              : l("questions." + k),
                        );
                      }}
                    >
                      <Icon />
                      {l("topics." + k)}
                    </button>
                  );
                })}
              </div>
              {answer && (
                <div className="chat-answer" role="status">
                  <b>{l("approved")}</b>
                  <p>{answer}</p>
                </div>
              )}
              {currentTopic && !topic && (
                <p className="guidance">{currentTopic.ask}</p>
              )}
              {!calling && !topic && !currentTopic && (
                <div className="chat-water" aria-hidden>
                  <svg
                    viewBox="0 0 440 115"
                    preserveAspectRatio="none"
                    fill="none"
                  >
                    <path
                      d="M0 38C130 155 310 17 440 60V115H0Z"
                      fill="var(--color-ice)"
                    />
                    <path
                      d="M0 66C236 155 317 -35 440 45V115H0Z"
                      fill="var(--line)"
                      opacity=".48"
                    />
                    <path
                      d="M0 46C178 175 279 -6 440 39"
                      stroke="var(--color-aqua)"
                      strokeWidth="1.5"
                      opacity=".52"
                    />
                  </svg>
                </div>
              )}
              {topic === "pain" && (
                <p className="warning">{t("guide.urgent")}</p>
              )}
            </div>
          )}
          {data?.closed ? (
            <p className="chat-time">{l("closed")}</p>
          ) : (
            <div className="guest-write">
              <div className="chat-tools">
                {!offlinePreview && (
                  <button
                    className="action"
                    disabled={box.held}
                    aria-expanded={calling}
                    onClick={() => {
                      call(!calling);
                      warn("");
                    }}
                  >
                    <PhoneCall />
                    {l(calling ? "closeCall" : "requestCall")}
                  </button>
                )}
                {!calling &&
                  (!booking || hasText) &&
                  text.trim().length <= 300 && (
                    <button
                      type="button"
                      disabled={box.held}
                      className="action"
                      onClick={proceed}
                    >
                      {booking ? <NotebookPen /> : <CalendarDays />}
                      {booking
                        ? c(context?.note ? "replace" : "attach")
                        : hasText
                          ? c("save")
                          : l("toBooking")}
                    </button>
                  )}
              </div>
              {calling && (
                <fieldset className="call-fields" disabled={box.held}>
                  <legend>{l("pickCall")}</legend>
                  <label>
                    {t("booking.mobile")}
                    <input
                      type="tel"
                      ref={revealPhone}
                      className="field"
                      autoComplete="off"
                      value={number}
                      maxLength={30}
                      onChange={(e) => phone(e.target.value)}
                    />
                  </label>
                  <label>
                    {l("callTime")}
                    <input
                      type="datetime-local"
                      className="field"
                      value={time}
                      onChange={(e) => pick(e.target.value)}
                    />
                  </label>
                  <p>{l("callHint")}</p>
                </fieldset>
              )}
              {photo && (
                <div className="preview-pic">
                  <Image
                    unoptimized
                    alt={l("photo")}
                    src={"data:" + photo.type + ";base64," + photo.data}
                    width={74}
                    height={54}
                  />
                  <button
                    className="icon"
                    disabled={box.held}
                    aria-label={l("removePhoto")}
                    onClick={() => image(undefined)}
                  >
                    <X />
                  </button>
                </div>
              )}
              {warning && (
                <p role="alert" className="error">
                  {warning}
                </p>
              )}
              <OutboxNotice box={box} />
              <div className="chat-compose">
                {!offlinePreview && (
                  <>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      ref={input}
                      hidden
                      onChange={(e) => {
                        upload(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                    <button
                      className="icon"
                      title={l("addPhoto")}
                      aria-label={l("addPhoto")}
                      disabled={box.held || reading}
                      onClick={() => input.current?.click()}
                    >
                      <ImagePlus />
                    </button>
                  </>
                )}
                <textarea
                  rows={2}
                  spellCheck={false}
                  maxLength={offlinePreview ? 300 : 1500}
                  autoComplete="off"
                  aria-label={l("prompt")}
                  placeholder={l("placeholder")}
                  value={text}
                  disabled={box.held}
                  onChange={(e) => edit(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      !offlinePreview &&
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
                {!offlinePreview && (
                  <button
                    className="icon send-chat"
                    disabled={!ok}
                    aria-label={l("send")}
                    aria-describedby={!started ? "chat-notice" : undefined}
                    title={l("send")}
                    onClick={send}
                  >
                    {!started && <span>{l("sendShort")}</span>}
                    <Send />
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="chat-foot">
            {!started && !offlinePreview && (
              <p id="chat-notice">{l("privacy")}</p>
            )}
            <p>{t("disclaimer")}</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
