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
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Hours, Logo, Popup, QuickNav } from "./shared";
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

export default function Home() {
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
              <a className="action guide-link" href="#kien-thuc">
                <BookOpen />
                {h("read")}
              </a>
            </div>
            <div className="hero-art">
              <div className="portrait">
                <Image
                  alt={h("alt")}
                  src="/ngoc-bien.webp"
                  fill
                  preload
                  sizes="(max-width:639px) 88vw,(max-width:1200px) 45vw, 550px"
                />
              </div>
            </div>
          </div>
        </section>
        <Guide />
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
              <details className="footnote">
                <summary>
                  <Stethoscope />
                  {h("profile")}
                </summary>
                <p>{missing("qualification")}</p>
              </details>
            </div>
          </div>
        </section>
        <section className="wrap services-line" id="dich-vu">
          <div>
            <p className="tag">{h("samples")}</p>
            <h2>{h("services")}</h2>
            <div className="treatments">
              {list("items").map((v, i) => {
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
            <p className="hint">{missing("scope")}</p>
          </div>
          <div className="estimate stack" id="bang-gia">
            <Wallet />
            <h2>{h("price")}</h2>
            <p>{h("estimate")}</p>
            <p className="hint">{missing("fees")}</p>
          </div>
        </section>
        <section className="wrap visit" id="quy-trinh">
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
        </section>
      </main>
      <footer id="lien-he" className="ice">
        <div className="wrap closing">
          <div className="stack">
            <h2>{clinic}</h2>
            <Hours />
            <p className="hint">{missing("license")}</p>
            <div className="actions">
              {["policy", "terms"].map((k) => (
                <Popup key={k} title={t(k)} body={t("pop." + k)}>
                  {k === "policy" && (
                    <p className="hint">{t("pop.policyDraft")}</p>
                  )}
                </Popup>
              ))}
            </div>
          </div>
          <div className="stack">
            <h2>{t("links.lien-he")}</h2>
            <p>{missing("contact")}</p>
            <p className="map-pending">
              <MapPin />
              {missing("map")}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
