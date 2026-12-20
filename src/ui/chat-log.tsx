"use client";
import { displayTime, displayVisit, displayDate } from "@/i18n/display";
import { useState, useEffect, useRef, useLayoutEffect } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowDown,
  CalendarDays,
  CheckCheck,
  ImageIcon,
  PhoneCall,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { dateKey } from "@/booking/rules";
import type { Page } from "@/chat/contracts";
import { chatRequest, mergeLines } from "./chat-client";
import { issue } from "./api-calendar";

function Picture({ id, staff }: { id: string; staff: boolean }) {
  const t = useTranslations("live"),
    all = useTranslations();
  const [src, set] = useState(""),
    [retry, attempt] = useState(0);
  useEffect(() => {
    let live = true,
      url = "";
    chatRequest<Blob>({ action: staff ? "staffPhoto" : "photo", id })
      .then((file) => {
        if (live) {
          url = URL.createObjectURL(file);
          set(url);
        }
      })
      .catch(() => {
        if (live) set("error");
      });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, staff, retry]);
  if (src === "error")
    return (
      <button className="action" onClick={() => attempt(retry + 1)}>
        {t("photoError")}
      </button>
    );
  if (!src)
    return (
      <span className="picture-wait">
        <ImageIcon />
      </span>
    );
  return (
    <Dialog.Root>
      <Dialog.Trigger className="chat-thumb" aria-label={t("viewPhoto")}>
        <Image
          unoptimized
          src={src}
          alt={t("photo")}
          width={172}
          height={130}
        />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil photo-shade" />
        <Dialog.Content
          className="popup photo-view"
          aria-describedby={undefined}
        >
          <Dialog.Title>{t("photo")}</Dialog.Title>
          <Image
            unoptimized
            src={src}
            alt={t("photo")}
            width={1200}
            height={1000}
          />
          <Dialog.Close className="icon dismiss" aria-label={all("close")}>
            <X />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function ChatLog({
  page,
  staffId,
  onCall,
  onLink,
}: {
  page: Page;
  staffId?: string;
  onCall?: () => void;
  onLink?: () => void;
}) {
  const t = useTranslations("live"),
    all = useTranslations(),
    lang = useLocale();
  const [past, setPast] = useState<Page>(),
    [loading, wait] = useState(false),
    [error, fail] = useState(""),
    [newer, badge] = useState(false);
  const log = useRef<HTMLDivElement>(null),
    near = useRef(true),
    height = useRef(0);
  const lines = mergeLines(past?.lines ?? [], page.lines);
  const last = lines.at(-1);
  const lastId = last?.id;
  const own = staffId ? last?.sender !== "guest" : last?.sender === "guest";
  function bottom() {
    const el = log.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
      near.current = true;
      badge(false);
    }
  }
  useLayoutEffect(() => {
    const el = log.current;
    if (!el) return;
    if (near.current || own) el.scrollTop = el.scrollHeight;
    else if (lastId) {
      const timer = setTimeout(() => badge(true), 0);
      return () => clearTimeout(timer);
    }
  }, [lastId, own]);
  useLayoutEffect(() => {
    const el = log.current;
    if (el && height.current) {
      el.scrollTop = el.scrollHeight - height.current;
      height.current = 0;
    }
  }, [past]);
  async function earlier() {
    wait(true);
    fail("");
    try {
      const before = lines[0].at;
      const data = await chatRequest<Page>(
        staffId
          ? { action: "thread", id: staffId, before }
          : { action: "history", before },
      );
      if (log.current)
        height.current = log.current.scrollHeight - log.current.scrollTop;
      setPast({ more: data.more, lines: mergeLines(data.lines, lines) });
    } catch (e) {
      fail(issue(e));
    } finally {
      wait(false);
    }
  }
  return (
    <div className="chat-history">
      <div
        className="chat-lines"
        ref={log}
        role="log"
        aria-label={t("messages")}
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          near.current = el.scrollHeight - el.scrollTop - el.clientHeight < 45;
          if (near.current) badge(false);
        }}
      >
        {(past?.more ?? page.more) && (
          <button className="action" disabled={loading} onClick={earlier}>
            {t("earlier")}
          </button>
        )}
        {error && <p role="alert">{t(error)}</p>}
        {lines.map((line, i) => {
          const self = staffId
            ? line.sender === "clinic"
            : line.sender === "guest";
          const first =
            i === 0 || dateKey(lines[i - 1].at) !== dateKey(line.at);
          const author = self ? t("you") : t(line.sender);
          return (
            <div className="chat-entry" key={line.id}>
              {first && (
                <p className="chat-day">
                  {displayDate(dateKey(line.at), lang)}
                </p>
              )}
              <div
                className="bubble"
                data-kind={
                  line.sender === "note" ? "note" : self ? "self" : "other"
                }
              >
                {(line.sender === "note" ||
                  (!self &&
                    (first || lines[i - 1].sender !== line.sender))) && (
                  <strong>{author}</strong>
                )}
                {line.image && <Picture id={line.image} staff={!!staffId} />}
                {line.text && <p>{line.text}</p>}
                {line.link === "call" && !staffId ? (
                  <button className="action" onClick={onCall}>
                    <PhoneCall />
                    {t("requestCall")}
                  </button>
                ) : line.link && line.link !== "call" ? (
                  <a
                    href={"/" + lang + "#" + line.link}
                    onClick={onLink}
                    target={staffId ? "_blank" : undefined}
                    rel="noreferrer"
                  >
                    {all("links." + line.link)}
                  </a>
                ) : null}
                {line.call && (
                  <p className="call-line">
                    <CalendarDays />
                    {t("callSent")}
                    {line.call.quote && (
                      <>
                        <br />
                        {line.call.quote}
                      </>
                    )}
                    <br />
                    {displayVisit(line.call.at, lang)}
                    <br />
                    {staffId
                      ? line.call.mobile
                      : "••• " + line.call.mobile.slice(-3)}
                  </p>
                )}
                <small>
                  <span className="sr-only">{author}</span>
                  {displayTime(line.at, lang)}
                  {self && (
                    <>
                      <CheckCheck aria-hidden />
                      {line === last && t("sent")}
                    </>
                  )}
                </small>
              </div>
            </div>
          );
        })}
      </div>
      {newer && (
        <button className="btn jump-new" onClick={bottom}>
          <ArrowDown />
          {t("new")}
        </button>
      )}
    </div>
  );
}
