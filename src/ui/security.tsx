"use client";
import Link from "next/link";
import {
  useState,
  useEffect,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  LogOut,
  MonitorSmartphone,
  ShieldCheck,
  History,
  Users,
  Plus,
  ChevronRight,
  LockKeyhole,
  AlertCircle,
  X,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Logo } from "./shared";
import { Field, Submit, Feedback, NewPassword, send, values } from "./access";
import type { Dashboard } from "@/auth/service";
import type { ErrorName } from "@/auth/policy";

const clock = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "medium",
  timeZone: "Asia/Ho_Chi_Minh",
});
const time = (s: string) => clock.format(new Date(s));
const path = {
  today: "/quan-tri",
  sessions: "/quan-tri/bao-mat",
  accounts: "/quan-tri/tai-khoan",
  audit: "/quan-tri/nhat-ky",
};
const links = [
  ["sessions", ShieldCheck],
  ["accounts", Users],
  ["audit", History],
] as const;
type Data = { data: Dashboard };
type Task = {
  action: "password" | "invite" | "toggle" | "renew";
  id?: string;
  name?: string;
  active?: boolean;
};
function label(task: Task) {
  return task.action === "toggle"
    ? task.active
      ? "enable"
      : "disable"
    : task.action === "password"
      ? "change"
      : task.action;
}
function leave() {
  window.location.replace("/quan-tri/dang-nhap");
}
function useExpiry(expires: number) {
  useEffect(() => {
    const timer = setTimeout(leave, Math.max(0, expires - Date.now()));
    function back(e: PageTransitionEvent) {
      if (e.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", back);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", back);
    };
  }, [expires]);
}
const subscribe = () => () => {};
function Logout() {
  // Don't offer a clickable sign-out control before its handler is attached.
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const t = useTranslations("auth"),
    [error, fail] = useState<ErrorName>();
  return (
    <>
      <button
        className="action"
        disabled={!ready}
        onClick={async () => {
          const r = await send({ action: "logout" });
          if (r.error && r.error !== "expired") fail(r.error);
          else leave();
        }}
      >
        <LogOut />
        {t("logout")}
      </button>
      <Feedback error={error} />
    </>
  );
}
type Notices = Pick<Dashboard, "handle" | "warnings" | "surge" | "backup">;
function useNotices(data: Dashboard) {
  const [latest, setLatest] = useState<Notices>(data);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if (data.view !== "sessions" && data.view !== "today") return;
    let running = false;
    const abort = new AbortController();
    async function refresh() {
      if (document.hidden || running) return;
      running = true;
      try {
        const res = await fetch("/api/quan-tri/canh-bao", {
          cache: "no-store",
          headers: { "x-vts-notices": "1" },
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(10000)]),
        });
        if (res.status === 401 || res.status === 403) return leave();
        if (!res.ok) throw Error();
        const item: Notices = await res.json();
        if (item.handle !== data.handle) return leave();
        if (!abort.signal.aborted) {
          setLatest(item);
          setOffline(false);
        }
      } catch {
        if (!abort.signal.aborted) setOffline(true);
      } finally {
        running = false;
      }
    }
    const timer = setInterval(refresh, 45000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      abort.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [data.handle, data.view]);
  return { ...latest, offline };
}
export function StaffBar({ data }: Data) {
  const notices = useNotices(data);
  const t = useTranslations("auth");
  useExpiry(data.expires);
  return (
    <div className="wrap staff-strip">
      <Link prefetch={false} className="action" href={path.sessions}>
        <ShieldCheck />
        {t("own")}
        {(notices.offline ||
          notices.surge ||
          notices.warnings.length > 0 ||
          (notices.backup && notices.backup.state !== "verified")) && (
          <span className="bell" role="img" aria-label={t("alert")}>
            !
          </span>
        )}
      </Link>
      <Logout />
    </div>
  );
}
function Proof({ task, close }: { task: Task; close: () => void }) {
  const t = useTranslations("auth");
  const [error, fail] = useState<ErrorName>(),
    [busy, wait] = useState(false),
    [temporary, show] = useState(""),
    [name, who] = useState(task.name || "");
  const title = label(task);
  async function submit(e: FormEvent<HTMLFormElement>) {
    const fields = values(e);
    if (busy) return;
    if (fields.again !== fields.newPassword) return fail("mismatch");
    delete fields.again;
    wait(true);
    fail(undefined);
    const { action, id, active } = task;
    const { error, data } = await send({ action, id, active, ...fields });
    wait(false);
    if (error === "expired") return leave();
    if (error) return fail(error);
    if (data?.temporary) {
      who(fields.handle || task.name || "");
      show(data.temporary);
    } else if (action === "password") leave();
    else window.location.reload();
  }
  function finish() {
    if (temporary) window.location.reload();
    else if (!busy) close();
  }
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) finish();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content
          className="popup stack proof"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <Dialog.Title>{t(temporary ? "temp" : title)}</Dialog.Title>
          <Dialog.Description>
            {temporary
              ? t("tempHint", { name })
              : task.action === "invite"
                ? t("inviteHint")
                : task.action === "password"
                  ? t("changeHint")
                  : t("editHint", { name })}
          </Dialog.Description>
          {temporary ? (
            <>
              <code>{temporary}</code>
              <button className="btn primary" onClick={finish}>
                {t("done")}
              </button>
            </>
          ) : (
            <form className="id-form" method="post" onSubmit={submit}>
              {task.action === "invite" && (
                <>
                  <Field name="handle" />
                  <p className="hint">{t("usernameHint")}</p>
                </>
              )}
              {task.action === "toggle" && !task.active && (
                <p>{t("disableHint")}</p>
              )}
              <p className="hint">{t("verifyAgain")}</p>
              <Field name="password" current />
              {task.action === "password" && <NewPassword />}
              <Field name="code" />
              <Feedback error={error} />
              <Submit
                label={task.action === "invite" ? "grant" : title}
                busy={busy}
              />
            </form>
          )}
          <Dialog.Close
            className="icon dismiss"
            aria-label={t("close")}
            disabled={busy}
          >
            <X />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
function Activity({
  events,
}: {
  events: (Dashboard["warnings"][number] & { target?: string })[];
}) {
  const t = useTranslations("auth");
  return (
    <ul className="log-list">
      {events.map((e, i) => (
        <li key={i}>
          <div>
            <strong>{t("events." + e.action)}</strong>
            <p>
              {e.actor || t("system")}
              {e.target && e.target !== e.actor ? " → " + e.target : null}
            </p>
          </div>
          <time dateTime={e.time}>{time(e.time)}</time>
        </li>
      ))}
    </ul>
  );
}
export default function Security({ data }: Data) {
  const t = useTranslations("auth");
  const [task, start] = useState<Task>(),
    [error, fail] = useState<ErrorName>();
  const view = data.view;
  const notices = useNotices(data);
  useExpiry(data.expires);
  async function end(id: string) {
    const r = await send({ action: "revoke", id });
    if (r.error === "expired") leave();
    else if (r.error) fail(r.error);
    else window.location.reload();
  }
  return (
    <>
      <header className="mast">
        <div className="wrap bar">
          <Logo />
          <Logout />
        </div>
      </header>
      <main className="security">
        <div className="wrap">
          {process.env.NODE_ENV === "development" && (
            <Link prefetch={false} className="action" href={path.today}>
              <ArrowLeft />
              {t("today")}
            </Link>
          )}
          <div className="id-layout">
            <aside>
              <p className="tag">
                {t(data.owner ? "roles.OWNER" : "roles.ASSOCIATE")}
              </p>
              <p className="username">{data.handle}</p>
              <nav aria-label={t("menu")}>
                {links.map(([k, Icon]) =>
                  data.owner || k === "sessions" ? (
                    <Link
                      prefetch={false}
                      key={k}
                      href={path[k]}
                      aria-current={view === k ? "page" : undefined}
                    >
                      <Icon />
                      {t(k)}
                      <ChevronRight />
                    </Link>
                  ) : null,
                )}
              </nav>
            </aside>
            <div className="desk">
              <h1>
                {t(
                  view === "audit"
                    ? "logTitle"
                    : view === "sessions"
                      ? "access"
                      : "accounts",
                )}
              </h1>
              {view === "sessions" && (
                <>
                  <p>{t("timeout")}</p>
                  <div role="status" className="security-health">
                    {notices.offline && <p>{t("paused")}</p>}
                    {notices.surge && (
                      <p className="notices attention">
                        <strong>{t("surge")}</strong> {t("checkAccess")}
                      </p>
                    )}
                    {notices.backup && !notices.offline && (
                      <div
                        className={
                          notices.backup.state === "verified"
                            ? "notices backup-ok"
                            : "notices attention"
                        }
                      >
                        <h2>
                          {notices.backup.state === "verified" ? (
                            <ShieldCheck aria-hidden="true" />
                          ) : (
                            <AlertCircle aria-hidden="true" />
                          )}
                          {t("backup.title")}
                        </h2>
                        <p>{t("backup." + notices.backup.state)}</p>
                        {notices.backup.time && (
                          <p className="hint">
                            {t("backup.time")}{" "}
                            <time dateTime={notices.backup.time}>
                              {time(notices.backup.time)}
                            </time>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  {notices.warnings.length > 0 && (
                    <section className="notices">
                      <h2>
                        <AlertCircle />
                        {t("notice")}
                      </h2>
                      <Activity events={notices.warnings} />
                      <p className="hint">{t("tips")}</p>
                    </section>
                  )}
                  <h2>{t("devices")}</h2>
                  <ul>
                    {data.sessions.map((s) => (
                      <li key={s.id} className="device">
                        <MonitorSmartphone />
                        <div>
                          <strong>{t(s.current ? "this" : "other")}</strong>
                          <p className="hint">
                            {t("last", { time: time(s.time) })}
                          </p>
                        </div>
                        {!s.current && (
                          <button className="action" onClick={() => end(s.id)}>
                            {t("end")}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                  <Feedback error={error} />
                  <button
                    className="btn"
                    onClick={() => start({ action: "password" })}
                  >
                    <LockKeyhole />
                    {t("change")}
                  </button>
                </>
              )}
              {view === "accounts" && (
                <>
                  <p>{t("inviteHint")}</p>
                  <button
                    className="btn primary"
                    onClick={() => start({ action: "invite" })}
                  >
                    <Plus />
                    {t("invite")}
                  </button>
                  <ul>
                    {data.accounts.map((person) => (
                      <li key={person.id} className="device">
                        <div>
                          <strong>{person.handle}</strong>
                          <p className="hint">
                            {t("roles." + person.role)} ·{" "}
                            {t(
                              !person.active
                                ? "inactive"
                                : person.pending
                                  ? "pending"
                                  : "active",
                            )}
                          </p>
                        </div>
                        {person.role === "ASSOCIATE" && (
                          <div className="actions">
                            {person.pending && person.active && (
                              <button
                                className="action"
                                onClick={() =>
                                  start({
                                    action: "renew",
                                    id: person.id,
                                    name: person.handle,
                                  })
                                }
                              >
                                {t("renew")}
                              </button>
                            )}
                            <button
                              className="action"
                              onClick={() =>
                                start({
                                  action: "toggle",
                                  id: person.id,
                                  active: !person.active,
                                  name: person.handle,
                                })
                              }
                            >
                              {t(person.active ? "disable" : "enable")}
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {view === "audit" && (
                <>
                  <p>{t("logHint")}</p>
                  <Activity events={data.events} />
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      {task && <Proof task={task} close={() => start(undefined)} />}
    </>
  );
}
