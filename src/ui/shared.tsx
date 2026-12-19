"use client";
import Image from "next/image";
import Link from "next/link";
import {
  usePathname,
  useRouter,
  useSelectedLayoutSegment,
} from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Menu as Bars,
  ChevronDown,
  Check,
  CalendarCheck2,
  Phone,
  X,
  Clock3,
} from "lucide-react";
import { Chat, useConsultation } from "./consultation";
import { AppointmentLookup } from "./appointment-lookup";
export { Chat };
import { flags, language, labels, locales, type Locale } from "@/i18n/locales";

export function Logo({ toTop = false }: { toTop?: boolean }) {
  const t = useTranslations();
  const locale = useLocale();
  const BrandLink = toTop ? "a" : Link;
  return (
    <BrandLink className="logo" href={toTop ? "#dau-trang" : "/" + locale}>
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M25 11C19 8 15 2 9 4C2 6 3 14 5 20L10 34Q12 39 15 34C19 28 21 28 25 34Q28 39 30 34L35 19C40 3 28 0 20 7" />
      </svg>
      {t("brand")}
    </BrandLink>
  );
}
export function LanguageChoice({
  selected,
  change,
}: {
  selected: Locale;
  change?: (l: Locale) => void;
}) {
  const t = useTranslations();
  const path = usePathname(),
    router = useRouter();
  function label(l: Locale, compact = false) {
    return (
      <span lang={language[l]} className="flag">
        <Image
          unoptimized
          src={"/" + flags[l] + ".svg"}
          alt=""
          width={24}
          height={18}
        />
        <span className={compact ? "wide" : ""}>{labels[l].lang}</span>
        {compact && <span className="small">{labels[l].short}</span>}
      </span>
    );
  }
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={
          (change ? t("booking.contact") : t("language")) +
          " · " +
          labels[selected].lang +
          (change ? "" : " · " + labels[selected].short)
        }
        className={change ? "field language" : "language"}
      >
        {label(selected, !change)}
        <ChevronDown size={16} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          className="sheet"
          align="end"
          sideOffset={6}
          collisionPadding={12}
        >
          <Menu.Label>{t("language")}</Menu.Label>
          {locales.map((l) => (
            <Menu.Item key={l} asChild>
              {change ? (
                <button
                  className="choice"
                  onClick={() => change(l)}
                  aria-current={selected === l}
                >
                  {label(l)}
                  {selected === l && <Check />}
                </button>
              ) : (
                <a
                  className="choice"
                  aria-current={selected === l}
                  onClick={(e) => {
                    if (
                      !e.ctrlKey &&
                      !e.metaKey &&
                      !e.shiftKey &&
                      !e.altKey &&
                      (location.search || location.hash)
                    ) {
                      e.preventDefault();
                      router.push(
                        "/" +
                          l +
                          path.slice(3) +
                          location.search +
                          location.hash,
                      );
                    }
                  }}
                  href={"/" + l + path.slice(3)}
                  hrefLang={language[l]}
                >
                  {label(l)}
                  {selected === l && <Check />}
                </a>
              )}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
export function Popup({
  title,
  body,
  children,
  icon,
  className = "action",
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  const t = useTranslations();
  return (
    <Dialog.Root>
      <Dialog.Trigger className={className}>
        {icon}
        {title}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content className="popup stack">
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Description>{body}</Dialog.Description>
          {children}
          <Dialog.Close aria-label={t("close")} className="icon dismiss">
            <X />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Header({ hidden = [] }: { hidden?: string[] }) {
  const t = useTranslations(),
    l = useLocale() as Locale;
  const [panel, setPanel] = useState<"menu" | "lookup" | null>(null);
  const desktop = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const links = Object.keys(t.raw("links"))
    .filter((k) => !hidden.includes(k))
    .map((k) => (
      <Link
        key={k}
        aria-current={path.split("/")[2] === k ? "page" : undefined}
        href={
          "/" +
          l +
          (k === "kien-thuc" && !hidden.includes("guide") ? "#" : "/") +
          k
        }
        onClick={() => setPanel(null)}
      >
        {t("links." + k)}
      </Link>
    ));
  const lookup = panel === "lookup";
  return (
    <header className="mast" id="dau-trang">
      <a href="#main" className="skip">
        {t("skip")}
      </a>
      <div className="wrap bar">
        <Logo />
        <nav aria-label={t("nav")}>{links}</nav>
        <div className="tools">
          <LanguageChoice selected={l} />
          <div className="mine">
            <button
              className="action"
              aria-haspopup="dialog"
              ref={desktop}
              onClick={() => setPanel("lookup")}
            >
              {t("mine")}
            </button>
          </div>
          <Dialog.Root
            open={panel !== null}
            onOpenChange={(open) => setPanel(open ? "menu" : null)}
          >
            <Dialog.Trigger className="icon burger" aria-label={t("open")}>
              <Bars />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="veil" />
              <Dialog.Content
                aria-describedby={undefined}
                className={
                  lookup ? "popup stack lookup-popup" : "popup mobile-links"
                }
                onCloseAutoFocus={(e) => {
                  if (desktop.current?.offsetWidth) {
                    e.preventDefault();
                    desktop.current.focus();
                  }
                }}
              >
                <Dialog.Title>{t(lookup ? "mine" : "brand")}</Dialog.Title>
                {lookup ? (
                  <AppointmentLookup focus />
                ) : (
                  <>
                    {links}
                    <button
                      className="action"
                      onClick={() => setPanel("lookup")}
                    >
                      {t("mine")}
                    </button>
                  </>
                )}
                <Dialog.Close className="icon dismiss" aria-label={t("close")}>
                  <X />
                </Dialog.Close>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
export function Hours() {
  const t = useTranslations();
  return (
    <p className="hours">
      <Clock3 size={19} />
      {t("today")}
      <span>{t("pending", { field: t("hours") })}</span>
    </p>
  );
}
function Book({ service }: { service?: string }) {
  const t = useTranslations(),
    locale = useLocale(),
    path = usePathname();
  const choice = useConsultation()?.suggestion?.choice;
  return (
    <Link
      className="btn primary"
      href={
        path.endsWith("/dat-lich")
          ? "#buoc-hien-tai"
          : "/" +
            locale +
            "/dat-lich" +
            (service
              ? "?dichVu=" + service
              : choice === undefined
                ? ""
                : "?chon=" + choice)
      }
    >
      <CalendarCheck2 aria-hidden />
      {t("book")}
    </Link>
  );
}
export function QuickNav({
  home = false,
  directory = false,
  service,
}: {
  home?: boolean;
  directory?: boolean;
  service?: string;
}) {
  const t = useTranslations();
  const segment = useSelectedLayoutSegment();
  // The home page places this same navigation in the introduction.
  if (!home && !directory && segment !== "dat-lich" && segment !== "lich-hen")
    return null;
  return (
    <nav
      className={
        directory
          ? "quick catalog-quick"
          : segment === "lich-hen"
            ? "quick lookup-chat"
            : "quick"
      }
      aria-label={t("tools")}
    >
      <Popup icon={<Phone />} title={t("phone")} body={t("pop.phone")} />
      <Chat quick />
      <Book service={service} />
    </nav>
  );
}
