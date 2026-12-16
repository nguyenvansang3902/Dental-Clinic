"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { CalendarDays, MessageCircle, NotebookPen, X } from "lucide-react";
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

export function Chat({
  quick = false,
  label,
  className,
  question,
  topic,
}: {
  quick?: boolean;
  label?: string;
  className?: string;
  question?: string;
  topic?: Suggestion;
}) {
  const t = useTranslations(),
    c = useTranslations("consult"),
    locale = useLocale();
  const path = usePathname(),
    router = useRouter(),
    booking = path.endsWith("/dat-lich");
  const context = useConsultation();
  const [open, setOpen] = useState(false),
    [text, edit] = useState("");
  const currentTopic =
    topic ?? (quick || booking ? context?.suggestion : undefined);
  const initial = question ?? (context?.note || currentTopic?.question);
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
        if (show) edit(initial ?? "");
        setOpen(show);
      }}
    >
      <Dialog.Trigger className={className ?? (quick ? "action" : "btn")}>
        <MessageCircle aria-hidden />
        {quick ? (
          <>
            <span className="mini-chat">{t("shortChat")}</span>
            <span className="full-chat">{t("chat")}</span>
          </>
        ) : (
          label || t("chat")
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
            <MessageCircle aria-hidden />
            {t("chat")}
          </div>
          <Dialog.Title>{c("heading")}</Dialog.Title>
          <Dialog.Description className="hint">
            {t("pop.chat")}
          </Dialog.Description>
          {currentTopic ? (
            <p className="guidance">{currentTopic.ask}</p>
          ) : (
            <div className="prompt-list" role="group" aria-label={c("draft")}>
              {(c.raw("ideas") as string[]).map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => edit(c.raw("requests")[i])}
                >
                  {s}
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
