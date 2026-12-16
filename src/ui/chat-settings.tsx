"use client";
import Image from "next/image";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useTranslations } from "next-intl";
import { BookOpenCheck, Check, X } from "lucide-react";
import {
  modes,
  topics,
  type ChatCommand,
  type Duty,
  type Topic,
} from "@/chat/contracts";
import { labels, flags, locales, language, type Locale } from "@/i18n/locales";
import { when } from "@/booking/rules";
import { chatRequest } from "./chat-client";
import { issue } from "./api-calendar";

export function ReplyLanguage({
  value,
  change,
}: {
  value: Locale;
  change: (l: Locale) => void;
}) {
  const a = useTranslations("admin.deskChat");
  return (
    <div className="chat-languages" role="group" aria-label={a("lang")}>
      {locales.map((k) => (
        <button
          key={k}
          type="button"
          className="flag"
          lang={language[k]}
          aria-pressed={value === k}
          onClick={() => change(k)}
        >
          <Image
            src={"/" + flags[k] + ".svg"}
            alt=""
            unoptimized
            width={23}
            height={17}
          />
          {labels[k].lang}
        </button>
      ))}
    </div>
  );
}
type Setting = Extract<ChatCommand, { action: "review" | "duty" }>;
function Edit({
  topic,
  locale,
  duty,
  save,
}: {
  topic: Topic;
  locale: Locale;
  duty: Duty;
  save: (cmd: Setting) => void;
}) {
  const a = useTranslations("admin.deskChat");
  const [source] = useState(duty.answers[topic]);
  const [text, write] = useState(
    source?.[locale] || a("drafts." + locale + "." + topic),
  );
  return (
    <>
      {locale !== "vi" && source?.vi && (
        <p className="chat-answer">
          {a("reference")} · {source.vi}
        </p>
      )}
      <label>
        {a("preview")} ·{" "}
        {a(source?.[locale] === text && text ? "approved" : "draft")}
        <textarea
          className="field"
          rows={4}
          value={text}
          maxLength={1500}
          lang={language[locale]}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <p className="hint">{a("base")}</p>
      <button
        className="btn primary"
        disabled={
          (!source?.vi && locale !== "vi") ||
          text.trim() === (source?.[locale] ?? "")
        }
        onClick={() =>
          save({
            action: "review",
            topic,
            locale,
            text,
            source: source?.source ?? 0,
          })
        }
      >
        <Check />
        {a("approve")}
      </button>
    </>
  );
}
function Settings({
  review,
  duty,
  close,
}: {
  review: boolean;
  duty: Duty;
  close: () => void;
}) {
  const a = useTranslations("admin.deskChat"),
    l = useTranslations("live");
  const [mode, change] = useState(duty.mode),
    [reply, update] = useState(duty.reply);
  const [topic, choose] = useState<Topic>("price"),
    [locale, lang] = useState<Locale>("vi");
  const [error, fail] = useState(""),
    [busy, wait] = useState(false);
  async function save(cmd: Setting) {
    wait(true);
    fail("");
    try {
      await chatRequest(cmd);
      close();
    } catch (e) {
      fail(issue(e));
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Dialog.Title>{a(review ? "manage" : "change")}</Dialog.Title>
      <Dialog.Description className="hint">
        {a(review ? "confirm" : "limit")}
      </Dialog.Description>
      <fieldset className="stack" disabled={busy}>
        {review ? (
          <>
            <div className="review-pickers">
              <label>
                {a("topic")}
                <select
                  className="field"
                  value={topic}
                  onChange={(e) => choose(e.target.value as Topic)}
                >
                  {topics.map((k) => (
                    <option value={k} key={k}>
                      {l("topics." + k)}
                    </option>
                  ))}
                </select>
              </label>
              <ReplyLanguage value={locale} change={lang} />
            </div>
            <Edit
              key={topic + locale}
              topic={topic}
              locale={locale}
              duty={duty}
              save={save}
            />
          </>
        ) : (
          <>
            {modes.map((m) => (
              <label className="shift-option" key={m}>
                <input
                  name="mode"
                  type="radio"
                  checked={mode === m}
                  onChange={() => {
                    change(m);
                    update("");
                  }}
                />
                {l(m)}
              </label>
            ))}
            <label>
              {a("timing")}
              <input
                className="field"
                value={reply}
                maxLength={90}
                placeholder={a("timeHint")}
                onChange={(e) => update(e.target.value)}
              />
            </label>
            <button
              className="btn primary"
              onClick={() => save({ action: "duty", mode, reply })}
            >
              <Check />
              {a("apply")}
            </button>
          </>
        )}
        {error && (
          <p role="alert" className="error">
            {l(error)}
          </p>
        )}
      </fieldset>
    </>
  );
}
export function ChatSettings({
  duty,
  review = false,
}: {
  duty: Duty;
  review?: boolean;
}) {
  const [open, toggle] = useState(false);
  const t = useTranslations(),
    a = useTranslations("admin.deskChat");
  return (
    <Dialog.Root open={open} onOpenChange={toggle}>
      <Dialog.Trigger
        className="action"
        title={a(review ? "manage" : "change")}
      >
        {review ? (
          <>
            <BookOpenCheck />
            {a("manage")}
          </>
        ) : (
          <span className="chat-shift" data-mode={duty.mode}>
            <i />
            {t("live." + duty.mode)}
            {duty.mode !== "away" && (
              <small>{a("until", { time: when(duty.until) })}</small>
            )}
          </span>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content className="popup stack settings-chat">
          <Settings review={review} duty={duty} close={() => toggle(false)} />
          <Dialog.Close className="icon dismiss" aria-label={t("close")}>
            <X />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
