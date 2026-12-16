"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { CalendarDays, MessageCircleMore, NotebookPen, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";

import type primary from "@/i18n/original.json";
export type Suggestion = (typeof primary.guide.topics)[number];
type Consultation = {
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
  const [from, setFrom] = useState(path);
  const [note, setNote] = useState("");
  const [suggestion, suggest] = useState<Suggestion>();
  if (from !== path) {
    setFrom(path);
    if (!path.endsWith("/dat-lich")) suggest(undefined);
    if (from.endsWith("/dat-lich")) setNote("");
  }
  return (
    <Draft.Provider value={{ note, setNote, suggestion, suggest }}>
      {children}
    </Draft.Provider>
  );
}

export function Chat({ quick = false }: { quick?: boolean }) {
  const t = useTranslations(),
    c = useTranslations("consult"),
    locale = useLocale();
  const path = usePathname(),
    router = useRouter(),
    booking = path.endsWith("/dat-lich");
  const context = useConsultation();
  const [open, setOpen] = useState(false);
  const currentTopic = context?.suggestion;
  const initial = context?.note || currentTopic?.question || "";
  const [draft, setDraft] = useState<{ source: string; text: string }>();
  const text = draft?.source === initial ? draft.text : initial;
  const edit = (text: string) => setDraft({ source: initial, text });
  const ideas = c.raw("ideas") as string[];
  const requests = c.raw("requests") as string[];
  const prompts = currentTopic
    ? [
        [currentTopic.name, currentTopic.question],
        [ideas[1], requests[1]],
      ]
    : ideas.map((label, i) => [label, requests[i]]);
  const selection = currentTopic?.choice;
  const hasText = Boolean(text.trim());
  function proceed() {
    if (hasText) context?.setNote(text.trim());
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
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(show) => {
        if (show && booking) setDraft(undefined);
        setOpen(show);
      }}
    >
      <Dialog.Trigger className="btn">
        <MessageCircleMore aria-hidden />
        {quick ? (
          <>
            <span className="mini-chat">{t("shortChat")}</span>
            <span className="full-chat">{t("chat")}</span>
          </>
        ) : (
          t("chat")
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content
          className="popup compose-note stack"
          lang="vi"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            if (e.currentTarget instanceof HTMLElement) e.currentTarget.focus();
          }}
        >
          <div className="compose-heading">
            <MessageCircleMore aria-hidden />
            {t("chat")}
          </div>
          <Dialog.Title>{c("heading")}</Dialog.Title>
          <Dialog.Description className="hint">
            {t("pop.chat")}
          </Dialog.Description>
          {currentTopic && <p className="guidance">{currentTopic.ask}</p>}
          {(!booking || !currentTopic) && (
            <div className="prompt-list" role="group" aria-label={c("draft")}>
              {prompts.map(([label, question]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={text === question}
                  onClick={() => edit(question)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <label className="full">
            {c("prompt")}
            <textarea
              className="field"
              autoComplete="off"
              spellCheck={false}
              placeholder={c("placeholder")}
              rows={3}
              maxLength={300}
              value={text}
              onChange={(e) => edit(e.target.value.replace(/[\r\n]+/g, " "))}
            />
          </label>
          <div className="between">
            <button
              type="button"
              className="action"
              disabled={!text}
              onClick={() => edit("")}
            >
              {c("erase")}
            </button>
            <span className="hint">{c("length", { n: text.length })}</span>
          </div>
          <button
            className="btn primary full"
            disabled={booking && !hasText}
            onClick={proceed}
          >
            {booking ? <NotebookPen /> : <CalendarDays />}
            {booking
              ? c(context?.note ? "replace" : "attach")
              : hasText
                ? c("save")
                : t("book")}
          </button>
          <p className="hint">
            {c("local")} {t("disclaimer")}
          </p>
          <Dialog.Close aria-label={t("close")} className="icon dismiss">
            <X />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
