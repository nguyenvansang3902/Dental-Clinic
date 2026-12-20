"use client";
import Image from "next/image";
import {
  BookOpen,
  Wallet,
  Plus,
  Stethoscope,
  MapPin,
  Sparkles,
  Baby,
} from "lucide-react";
import * as Accordion from "@radix-ui/react-accordion";
import type { Area, Rate } from "@/catalog/contracts";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Hours, Logo, QuickNav } from "./shared";
import Guide from "./guide";

function HomeActions() {
  const anchor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const slot = anchor.current;
    if (!slot) return;
    // Observe the space in the hero, never the controls that move out of it.
    const observer = new IntersectionObserver(
      ([entry]) => {
        slot.toggleAttribute("data-docked", entry.boundingClientRect.top < 0);
      },
      // A jump back to the top can leave the slot below a short viewport.
      { threshold: 1, rootMargin: "0px 0px 100% 0px" },
    );
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="home-actions" ref={anchor}>
      <div className="contact-strip">
        <Logo toTop />
        <QuickNav home />
      </div>
    </div>
  );
}

export default function Home({
  hidden,
  featured,
  preview,
}: {
  hidden: Area[];
  featured: { slug: string; name: string; group: string }[];
  preview: Rate[];
}) {
  const base = "/" + useLocale() + "/";
  const show = (...keys: Area[]) => keys.every((k) => !hidden.includes(k));
  const services = show("featured", "dich-vu"),
    prices = show("estimate", "bang-gia");
  const link = (page: string, key: string) => (
    <a className="action" href={base + page}>
      {t("directory." + key)}
    </a>
  );
  const t = useTranslations(),
    h = useTranslations("intro");
  const clinic = t("brand");
  const missing = (key: string) => t("pending", { field: h(key) });
  const list = (key: string) => h.raw(key) as string[];
  return (
    <>
      <main id="main" className="boutique">
        <section className="welcome">
          <div className="wrap hero">
            <div className="intro">
              <p className="tag">{h("first")}</p>
              <h1>
                {h("line1")}
                <br />
                <span>
                  {h("line2")}
                  <svg
                    className="smile"
                    viewBox="0 0 144 16"
                    aria-hidden="true"
                    fill="none"
                  >
                    <path d="M2 3Q68 20 142 2Q78 26 2 3Z" fill="currentColor" />
                  </svg>
                </span>
              </h1>
              <p className="lead">{h("lead")}</p>
              <HomeActions />
              {show("kien-thuc", "guide") && (
                <a className="action guide-link" href="#kien-thuc">
                  <BookOpen />
                  {h("read")}
                </a>
              )}
            </div>
            <div className="hero-art">
              <div className="portrait">
                <Image
                  alt={h("alt")}
                  src="/ngoc-bien.webp"
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width:639px) 88vw,(max-width:1200px) 45vw, 550px"
                />
              </div>
            </div>
          </div>
        </section>
        {show("kien-thuc", "guide") && <Guide />}
        {show("bac-si", "profile") && (
          <section id="bac-si" className="ice">
            <div className="wrap doctor-story">
              <div className="photo-care">
                <Image
                  src="/cham-soc.jpg"
                  alt=""
                  fill
                  sizes="(max-width:639px) 90vw, (max-width:1199px) 40vw, 465px"
                />
              </div>
              <div>
                <p className="tag">{h("primary")}</p>
                <h2>{t("doctor")}</h2>
                <p className="byline">{h("owner", { clinic })}</p>
                <p>{h("consultation")}</p>
                {link("bac-si", "doctor")}
              </div>
            </div>
          </section>
        )}
        {(services || prices) && (
          <section className="wrap services-line" id="dich-vu">
            {services && (
              <div>
                <p className="tag">{h("samples")}</p>
                <h2>{h("services")}</h2>
                <div className="treatments">
                  {featured.length
                    ? featured.map((s) => (
                        <div key={s.slug}>
                          <Stethoscope />
                          <div>
                            <h3>
                              <a href={base + "dich-vu/" + s.slug}>{s.name}</a>
                            </h3>
                            <p>{s.group}</p>
                          </div>
                        </div>
                      ))
                    : list("items").map((v, i) => {
                        const Mark = [Stethoscope, Sparkles, Baby][i];
                        return (
                          <div key={v}>
                            <Mark />
                            <div>
                              <h3>{v}</h3>
                              <p>{list("servicesText")[i]}</p>
                            </div>
                          </div>
                        );
                      })}
                </div>
                {!featured.length && <p className="hint">{missing("scope")}</p>}
                {link("dich-vu", "more")}
              </div>
            )}
            {prices && (
              <div className="estimate stack" id="bang-gia">
                <Wallet />
                <h2>{h("price")}</h2>
                <p>{h("estimate")}</p>
                {preview.length ? (
                  <>
                    {preview.map((r) => (
                      <p key={r.id} className="between">
                        <span>{r.name}</span>
                        <strong>
                          {r.amount} / {t("directory.unit." + r.unit)}
                        </strong>
                      </p>
                    ))}
                    <p className="hint">{t("directory.reference")}</p>
                  </>
                ) : (
                  <p className="hint">{missing("fees")}</p>
                )}
                {link("bang-gia", "fees")}
              </div>
            )}
          </section>
        )}
        {(show("visit") || show("faq")) && (
          <section className="wrap visit" id="quy-trinh">
            {show("visit") && (
              <div>
                <h2>{h("visit")}</h2>
                <ol>
                  {list("steps").map((title, i) => (
                    <li key={title}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3>{title}</h3>
                        <p>{list("stepText")[i]}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="hint">{h("waiting")}</p>
              </div>
            )}
            {show("faq") && (
              <div>
                <h2>{h("faq")}</h2>
                <Accordion.Root type="single" collapsible className="mt-6">
                  {list("questions").map((v, i) => (
                    <Accordion.Item value={"q" + i} key={v}>
                      <Accordion.Header>
                        <Accordion.Trigger className="row">
                          {v}
                          <Plus />
                        </Accordion.Trigger>
                      </Accordion.Header>
                      <Accordion.Content className="pb-6">
                        {list("answers")[i]}
                      </Accordion.Content>
                    </Accordion.Item>
                  ))}
                </Accordion.Root>
              </div>
            )}
          </section>
        )}
      </main>
      <footer id="lien-he" className="ice">
        <div className="wrap closing">
          <div className="stack">
            <h2>{clinic}</h2>
            {show("lien-he", "contact") && <Hours />}
            <p className="hint">{missing("license")}</p>
            <div className="actions">
              {show("chinh-sach") && link("chinh-sach", "names.chinh-sach")}
              {show("dieu-khoan") && link("dieu-khoan", "names.dieu-khoan")}
              {show("kien-thuc") && link("kien-thuc", "news")}
            </div>
          </div>
          {show("lien-he", "contact") && (
            <div className="stack">
              <h2>{t("links.lien-he")}</h2>
              <p>{missing("contact")}</p>
              <p className="map-pending">
                <MapPin />
                {missing("map")}
              </p>
              {link("lien-he", "contact")}
            </div>
          )}
        </div>
      </footer>
    </>
  );
}
