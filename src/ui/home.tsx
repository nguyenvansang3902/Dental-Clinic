"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Image as Picture, MapPin, Plus } from "lucide-react";
import * as Accordion from "@radix-ui/react-accordion";
import { useLocale, useTranslations } from "next-intl";
import { Book, Chat, Hours, Popup } from "./shared";

export default function Home() {
  const t = useTranslations(),
    h = useTranslations("intro");
  const clinic = t("brand"),
    book = "/" + useLocale() + "/dat-lich";
  const missing = (key: string) => t("pending", { field: h(key) });
  const list = (key: string) => h.raw(key) as string[];
  const placeholder = (key: string) => (
    <div className="placeholder">
      {key === "map" ? <MapPin /> : <Picture />}
      {missing(key)}
    </div>
  );
  const actions = (
    <div className="actions">
      <Book />
      <Chat />
    </div>
  );
  return (
    <>
      <main id="main">
        <section className="ice">
          <div className="wrap hero">
            <div className="portrait">
              <Image
                alt={h("alt")}
                src="/cham-soc.jpg"
                fill
                preload
                sizes="(max-width:639px) 90vw,(max-width:1200px) 42vw, 500px"
              />
            </div>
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
              {actions}
              <Hours />
            </div>
          </div>
        </section>
        <section className="wrap split prep">
          <h2>{h("prepare")}</h2>
          <div>
            <a className="row" href="#quy-trinh">
              {h("visit")}
              <ArrowRight />
            </a>
            <a className="row" href="#bang-gia">
              {h("cost")}
              <ArrowRight />
            </a>
          </div>
        </section>
        <section className="ice block-pad">
          <div className="wrap">
            <p className="tag">{h("byNeed")}</p>
            <h2>{h("issue")}</h2>
            <div className="needs">
              {list("needs").map((v, i) => (
                <Link
                  key={v}
                  className="row"
                  href={book + "?chon=" + [1, 1, 1, 2, 2, 2, 1, 0][i]}
                >
                  {v}
                  <ArrowRight />
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className="wrap block-pad" id="dich-vu">
          <p className="tag">{h("samples")}</p>
          <h2>{h("services", { clinic })}</h2>
          <div className="trio">
            {list("items").map((v, i) => (
              <div key={v}>
                <h3>{v}</h3>
                {i === 0 ? (
                  <Link className="row" href={book + "?chon=1"}>
                    {h("select")}
                    <ArrowRight />
                  </Link>
                ) : (
                  <Chat className="action" label={h("ask")} />
                )}
              </div>
            ))}
          </div>
          <p className="hint">{missing("scope")}</p>
        </section>
        <section id="bac-si" className="ice block-pad">
          <div className="wrap split">
            {placeholder("portrait")}
            <div className="stack">
              <p className="tag">{h("primary")}</p>
              <h2>{t("doctor")}</h2>
              <p>{h("owner", { clinic })}</p>
              <p className="hint">{missing("qualification")}</p>
              <Chat />
            </div>
          </div>
        </section>
        <section className="wrap block-pad" id="quy-trinh">
          <h2>{h("visit")}</h2>
          <ol className="trio">
            {list("steps").map((v, i) => (
              <li key={v}>
                <span className="tag">{String(i + 1).padStart(2, "0")}</span>
                <h3>{v}</h3>
              </li>
            ))}
          </ol>
          <p className="hint">{h("waiting")}</p>
        </section>
        <section className="ice block-pad">
          <div className="wrap split">
            <div className="stack">
              <p className="tag">{h("space")}</p>
              <h2>{h("facilities")}</h2>
              <p>{missing("equip")}</p>
            </div>
            {placeholder("photo")}
          </div>
        </section>
        <section className="wrap block-pad split start">
          <div className="stack" id="bang-gia">
            <h2>{h("price")}</h2>
            <p>{h("estimate")}</p>
            <p className="hint">{missing("fees")}</p>
            <Chat label={h("askPrice")} />
          </div>
          <div id="kien-thuc">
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
      <footer id="lien-he">
        <div className="ice block-pad">
          <div className="wrap split">
            <div className="stack">
              <h2>{clinic}</h2>
              <Hours />
              <p>{missing("contact")}</p>
              <p className="hint">{missing("license")}</p>
              <div className="actions">
                {["policy", "terms"].map((k) => (
                  <Popup key={k} title={t(k)} body={t("pop." + k)}>
                    <p>{t("legal")}</p>
                  </Popup>
                ))}
              </div>
            </div>
            {placeholder("map")}
          </div>
        </div>
        <div className="wrap end-actions">{actions}</div>
      </footer>
    </>
  );
}
