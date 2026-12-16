"use client";
import { useRouter } from "next/navigation";
import CatalogOffice from "./catalog-office";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bell,
  CalendarPlus,
  Check,
  ChevronRight,
  ChevronLeft,
  CircleCheck,
  RefreshCw,
  X,
  CalendarDays,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useTranslations } from "next-intl";
import type { Desk, Item } from "@/booking/desk";
import {
  weekday,
  dateKey,
  day,
  midnight,
  mutable,
  shortDate,
  when,
  clock,
  type Cmd,
  type ServiceChoice,
} from "@/booking/rules";
import { Logo } from "./shared";
import { request, issue } from "./api-calendar";
import { Office } from "./chat-office";
import { useStream } from "./chat-client";
import { waiting, unread, type Inbox } from "@/chat/contracts";
import Booking from "./booking";
import { Process, Hours } from "./clinic-tools";

export default function Clinic({
  owner,
  services,
  pushKey,
}: {
  owner: boolean;
  services: ServiceChoice[];
  pushKey?: string;
}) {
  const t = useTranslations(),
    a = useTranslations("admin"),
    c = useTranslations("calendar");
  const router = useRouter();
  const [view, show] = useState("today"),
    [date, select] = useState(""),
    [week, weekly] = useState(false),
    [staff, filter] = useState(""),
    [chair, choose] = useState("");
  const [data, set] = useState<Desk & { rangeStart: string }>(),
    [error, fail] = useState(""),
    [state, msg] = useState(""),
    [panel, open] = useState(""),
    [item, focus] = useState<Item>(),
    [drop, target] = useState(""),
    [busy, wait] = useState(false),
    [sound, hear] = useState("");
  const audio = useRef<AudioContext | null>(null),
    last = useRef(0),
    seq = useRef(0);
  const chat = useStream<Inbox>("office");
  const previous = useRef<number | undefined>(undefined);
  const awaiting = chat.data?.rows.filter(waiting).length ?? 0;
  const fresh = chat.data?.rows.filter(unread).length ?? 0;
  const ring = useCallback(
    (title: string, tag: string) => {
      if (!audio.current) return;
      const ctx = audio.current,
        osc = ctx.createOscillator(),
        gain = ctx.createGain();
      gain.gain.value = 0.08;
      osc.frequency.value = 660;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.stop(ctx.currentTime + 0.4);
      if (
        !pushKey &&
        "Notification" in window &&
        Notification.permission === "granted" &&
        "serviceWorker" in navigator
      ) {
        void navigator.serviceWorker
          .getRegistration()
          .then((r) => r?.showNotification(title, { tag }))
          .catch(() => {});
      }
    },
    [pushKey],
  );
  useEffect(() => {
    if (!chat.data) return;
    const lastGuest = chat.data.rows.reduce((n, r) => Math.max(n, r.guest), 0);
    if (previous.current !== undefined && lastGuest > previous.current)
      ring(t("live.alert"), "vts-chat");
    previous.current = lastGuest;
  }, [chat.data, ring, t]);
  const load = useCallback(async () => {
    const attempt = ++seq.current;
    try {
      const rangeStart = date || dateKey(Date.now());
      const d = await request<Desk>({
        action: "desk",
        date: rangeStart,
      });
      if (attempt !== seq.current) return;
      if (
        last.current &&
        audio.current &&
        d.items.some((x) => x.created > last.current && x.status === "PENDING")
      ) {
        ring(c("team"), "vts-calendar");
      }
      last.current = d.now;
      set({ ...d, rangeStart });
    } catch (e) {
      fail(issue(e));
      if (issue(e) === "denied") {
        set(undefined);
        open("");
      }
    }
  }, [date, c, ring]);
  useEffect(() => {
    const ready = setTimeout(load, 0),
      timer = setInterval(() => {
        if ((!document.hidden || audio.current) && !panel) void load();
      }, 20000);
    return () => {
      clearTimeout(ready);
      clearInterval(timer);
    };
  }, [load, panel]);
  async function enable() {
    try {
      const ctx = (audio.current ??= new AudioContext());
      await ctx.resume();
      hear("sound");
      if (
        !("Notification" in window) ||
        !("serviceWorker" in navigator) ||
        (await Notification.requestPermission()) !== "granted"
      )
        return;
      const reg = await navigator.serviceWorker.register("/lich-sw.js");
      await navigator.serviceWorker.ready;
      if (!pushKey) {
        hear("localEnabled");
        return;
      }
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: pushKey,
      });
      const keys = sub.toJSON().keys!;
      await request({
        action: "subscribe",
        endpoint: sub.endpoint,
        keys: { auth: keys.auth, p256dh: keys.p256dh },
      });
      hear("enabled");
    } catch {
      hear("unavailable");
    }
  }
  function dialog(name = "", row?: Item, drop = "") {
    focus(row);
    open(name);
    target(drop);
    fail("");
    msg("");
  }
  async function send(x: Cmd) {
    if (busy) return false;
    wait(true);
    fail("");
    try {
      await request(x);
      await load();
      dialog();
      msg(
        x.action === "lock"
          ? "lockSaved"
          : x.action === "schedule"
            ? "scheduleSaved"
            : "done",
      );
      return true;
    } catch (e) {
      fail(issue(e));
      return false;
    } finally {
      wait(false);
    }
  }
  function nav(name: string) {
    if (view === "content") router.refresh();
    show(name);
    select("");
    filter("");
    choose("");
    msg("");
    fail("");
    window.scrollTo(0, 0);
  }
  if (view === "add")
    return <Booking initial={-1} services={services} office />;
  const today = data ? dateKey(data.now) : "",
    start = date || today;
  const rows = data?.items ?? [],
    pending = rows.filter((x) => x.status === "PENDING"),
    todo = rows.filter((x) => x.notice),
    affected = rows.filter((x) => x.affected),
    due = rows.filter((x) => x.recall && dateKey(x.recall) <= today),
    visits = rows.filter(
      (x) =>
        dateKey(x.start) === today &&
        ["CONFIRMED", "PENDING", "ARRIVED", "COMPLETED"].includes(x.status),
    );
  const labels = [
    c("PENDING"),
    a("count"),
    a.raw("metrics")[2],
    a.raw("metrics")[3],
  ];
  const findDoc = (x: Item) =>
    data?.people.find((p) => p.id === x.doctor)?.display_name;
  function details(x: Item) {
    dialog("heading", x);
  }
  function row(x: Item, compact = false) {
    const canDrag = week && view === "schedule" && mutable(x.status);
    return (
      <div
        key={x.id}
        className="appointment"
        data-code={x.code}
        draggable={canDrag}
        onDragStart={(e) => e.dataTransfer.setData("text/plain", x.id)}
      >
        <button className="jump" onClick={() => details(x)}>
          <span>
            <strong>{compact ? clock(x.start) : when(x.start)}</strong>
            <span className="hint">{x.code}</span>
          </span>
          <span>
            {x.service}
            <span className="hint">
              {findDoc(x)}{" "}
              {x.chair &&
                " · " + data?.chairs.find((ch) => ch.id === x.chair)?.code}
            </span>
            {x.warning && <strong className="warning">{a("waiting")}</strong>}
            {x.affected && <strong className="warning">{a("callNow")}</strong>}
            {x.status !== "PENDING" && (
              <span className="hint">{c(x.status)}</span>
            )}
            {x.recall && (
              <span className="hint">
                {a("recall")} · {shortDate(x.recall)}
              </span>
            )}
          </span>
          <ChevronRight />
        </button>
        {x.status === "PENDING" && !compact && !x.affected && (
          <button
            className="btn primary"
            disabled={busy}
            onClick={() =>
              send({
                action: "transition",
                id: x.id,
                revision: x.revision,
                to: "CONFIRMED",
              })
            }
          >
            <Check />
            {a("confirm")}
          </button>
        )}
      </div>
    );
  }
  const groups: [string, Item[]][] = [
    ["alert", affected],
    [
      "review",
      pending
        .filter((x) => !x.affected)
        .sort((x, y) => Number(y.warning) - Number(x.warning)),
    ],
    ["unreported", todo],
    ["follow", due],
  ];
  function navigate(n: number) {
    select(dateKey(midnight(start) + n * day * (week ? 7 : 1)));
  }
  const errorText = error && (
    <p role="alert" className="error">
      {c(error)}
    </p>
  );
  return (
    <>
      <header className="admin-head">
        <a className="skip" href="#main">
          {t("skip")}
        </a>
        <div className="wrap bar">
          <Logo />
          <button className="action" onClick={enable}>
            <Bell />
            {a(sound || "notice")}
          </button>
        </div>
        <nav className="wrap office-nav" aria-label={t("nav")}>
          <button
            className="action"
            aria-pressed={view === "today"}
            onClick={() => nav("today")}
          >
            {t("today")}
          </button>
          <button
            className="action"
            aria-pressed={view === "schedule"}
            onClick={() => nav("schedule")}
          >
            {a("schedule")}
          </button>
          <button
            className="action"
            aria-pressed={view === "inbox"}
            onClick={() => nav("inbox")}
          >
            {a("inbox")}
            {fresh > 0 && <b className="chat-count">{fresh}</b>}
          </button>
          <button
            className="action"
            aria-pressed={view === "content"}
            onClick={() => nav("content")}
          >
            {a(owner ? "editor.title" : "editor.content")}
          </button>
          {owner && (
            <>
              <button className="action" onClick={() => dialog("lock")}>
                {a("lock")}
              </button>
              <button className="action" onClick={() => dialog("settings")}>
                {a("settings")}
              </button>
            </>
          )}
        </nav>
      </header>
      {view === "content" ? (
        <CatalogOffice owner={owner} />
      ) : view === "inbox" ? (
        <Office
          data={chat.data}
          error={chat.error}
          owner={owner}
          services={services}
        />
      ) : (
        <main id="main" className="workspace admin">
          <div className="wrap stage">
            <div className="between desk-title">
              <div>
                <div className="tag">
                  {today && today.split("-").reverse().join("/")}
                </div>
                <h1>{view === "today" ? t("today") : a("schedule")}</h1>
              </div>
              <button className="btn primary" onClick={() => nav("add")}>
                <CalendarPlus />
                {a("add")}
              </button>
            </div>
            {!panel && errorText}
            {state && (
              <p role="status" className="success">
                {a(state)}
              </p>
            )}
            {!!data?.alerts && <p className="warning">{a("issue")}</p>}
            {!data ? (
              <p role="status">{t("booking.loading")}</p>
            ) : view === "today" ? (
              <>
                {awaiting > 0 && (
                  <button
                    className="action awaiting"
                    onClick={() => nav("inbox")}
                  >
                    {a.raw("metrics")[1]}{" "}
                    <b className="chat-count">{awaiting}</b>
                  </button>
                )}
                <dl className="metrics">
                  {[pending, todo, visits, due].map((arr, i) => (
                    <div key={i}>
                      <dt>{labels[i]}</dt>
                      <dd>{arr.length}</dd>
                    </div>
                  ))}
                </dl>
                <div className="columns">
                  <section className="panel stack">
                    <div className="between">
                      <h2>{a("review")}</h2>
                      <button
                        className="action"
                        onClick={() => {
                          fail("");
                          void load();
                        }}
                      >
                        <RefreshCw />
                        {c("refresh")}
                      </button>
                    </div>
                    {!groups.some(([, items]) => items.length) && (
                      <div className="stack full empty">
                        <CircleCheck />
                        <h3>{a("nomore")}</h3>
                        <p>{a("unready")}</p>
                      </div>
                    )}
                    {groups.map(([name, items]) =>
                      items.length ? (
                        <div key={name} className="full">
                          <h3
                            className={
                              name === "alert" ? "warning" : "queue-title"
                            }
                          >
                            {name === "review" ? a.raw("titles")[0] : a(name)}
                          </h3>
                          {items.map((x) => row(x))}
                        </div>
                      ) : null,
                    )}
                  </section>
                  <section className="panel stack">
                    <h2>{a("upcoming")}</h2>
                    {visits.length ? (
                      visits.map((x) => row(x, true))
                    ) : (
                      <p>{a("noSchedule")}</p>
                    )}
                    <button className="action" onClick={() => nav("schedule")}>
                      <CalendarDays />
                      {a("view")}
                    </button>
                  </section>
                </div>
              </>
            ) : (
              <section className="panel stack planner">
                <div className="actions full">
                  <button
                    className="btn"
                    aria-pressed={!week}
                    onClick={() => weekly(false)}
                  >
                    {a("day")}
                  </button>
                  <button
                    className="btn"
                    aria-pressed={week}
                    onClick={() => weekly(true)}
                  >
                    {a("week")}
                  </button>
                  <button className="action" onClick={() => select("")}>
                    {t("today")}
                  </button>
                </div>
                <div className="date-line">
                  <button
                    className="icon"
                    aria-label={a("previous")}
                    onClick={() => navigate(-1)}
                  >
                    <ChevronLeft />
                  </button>
                  <input
                    type="date"
                    className="field"
                    aria-label={a("date")}
                    value={start}
                    onChange={(e) => select(e.target.value)}
                  />
                  <button
                    className="icon"
                    aria-label={a("later")}
                    onClick={() => navigate(1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
                <div className="inputs">
                  <select
                    className="field"
                    aria-label={t("booking.dentist")}
                    value={staff}
                    onChange={(e) => filter(e.target.value)}
                  >
                    <option value="">{a("doctor")}</option>
                    {data.people.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.display_name}
                      </option>
                    ))}
                  </select>
                  <select
                    className="field"
                    aria-label={a("chairs")}
                    value={chair}
                    onChange={(e) => choose(e.target.value)}
                  >
                    <option value="">{a("chairFilter")}</option>
                    {data.chairs.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code}
                      </option>
                    ))}
                  </select>
                </div>
                {week && <p className="hint">{a("drag")}</p>}
                {data.rangeStart !== start ? (
                  !error && <p role="status">{a("loadingSchedule")}</p>
                ) : (
                  <div className={week ? "agenda week" : "agenda"}>
                    {Array.from({ length: week ? 7 : 1 }, (_, i) => {
                      const date = dateKey(midnight(start) + i * day);
                      const list = rows.filter(
                        (x) =>
                          dateKey(x.start) === date &&
                          (!staff || x.staff.includes(staff)) &&
                          (!chair || x.chair === chair),
                      );
                      return (
                        <section
                          key={date}
                          className="agenda-day"
                          data-today={date === today}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const id = e.dataTransfer.getData("text/plain"),
                              x = rows.find((x) => x.id === id);
                            if (x && mutable(x.status))
                              dialog("heading", x, date);
                          }}
                        >
                          <h3>
                            {a.raw("days")[weekday(midnight(date)) - 1]} ·{" "}
                            {shortDate(midnight(date))}
                          </h3>
                          {list.length ? (
                            list.map((x) => row(x, true))
                          ) : (
                            <p className="hint">{a("noSchedule")}</p>
                          )}
                        </section>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </main>
      )}
      <Dialog.Root
        open={!!panel}
        onOpenChange={(v) => {
          if (!v) dialog();
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="veil office-veil" />
          <Dialog.Content
            className="panel stack office-sheet"
            aria-describedby={undefined}
          >
            <div className="between">
              <Dialog.Title>{item?.code || (panel && a(panel))}</Dialog.Title>
              <Dialog.Close className="icon" aria-label={t("close")}>
                <X />
              </Dialog.Close>
            </div>
            {errorText}
            {item ? (
              <Process item={item} send={send} busy={busy} drop={drop} />
            ) : (
              data &&
              owner && (
                <Hours
                  data={data}
                  busy={busy}
                  lock={panel === "lock"}
                  send={send}
                />
              )
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
