import { useTranslations } from "next-intl";
import type { useOutbox } from "./chat-client";
export const chatTopics = [
  "price",
  "hours",
  "address",
  "book",
  "pain",
] as const;
export function OutboxNotice({ box }: { box: ReturnType<typeof useOutbox> }) {
  const t = useTranslations("live");
  if (box.pending)
    return (
      <p role="status" className="hint">
        {t("sending")}
      </p>
    );
  if (!box.error) return null;
  return (
    <div role="alert" className="chat-retry">
      <span>{t(box.error)}</span>
      {box.held && (
        <>
          <button className="action" onClick={box.retry}>
            {t("retry")}
          </button>
          <button className="action" onClick={box.cancel}>
            {t("cancel")}
          </button>
        </>
      )}
    </div>
  );
}
