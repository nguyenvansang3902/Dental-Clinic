"use client";
import { displayDate } from "@/i18n/display";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Search, BookOpen, Stethoscope, Layers, ScanLine } from "lucide-react";
import { PriceMedia } from "./price-media";
import type { Rate, Promotion } from "@/catalog/contracts";
import { useConsultation } from "./consultation";

export function Rates({ rates, name }: { rates: Rate[]; name: string }) {
  const t = useTranslations("directory"),
    dateLocale = useLocale(),
    ctx = useConsultation();
  return (
    <div className="rate-lines">
      {rates.map((r) => (
        <div key={r.id} className="rate-line">
          <div>
            <h3>{r.name}</h3>
            {r.note && <p>{r.note}</p>}
            {r.warranty && <p>{t("warranty", { text: r.warranty })}</p>}
            {r.date && (
              <p className="hint">
                {t("since", { date: displayDate(r.date, dateLocale) })}
              </p>
            )}
          </div>
          {r.mode === "REQUEST" ? (
            <button
              className="btn"
              onClick={() =>
                ctx?.quote.current?.(t("ask", { service: name, name: r.name }))
              }
            >
              {t("request")}
            </button>
          ) : (
            <p className="rate-amount">
              {r.amount} <span>/ {t("unit." + r.unit)}</span>
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
type Summary = {
  slug: string;
  name: string;
  group: string;
  rates: Rate[];
  intro: string;
};
export function DirectoryList({
  items,
  prices,
  promotion,
}: {
  promotion?: Promotion | null;
  items: Summary[];
  prices: boolean;
}) {
  const [value, set] = useState(""),
    [category, filter] = useState("");
  const t = useTranslations("directory"),
    locale = useLocale();
  const groups = [...new Set(items.map((s) => s.group))];
  const filtered = items.filter(
    (s) =>
      (!category || s.group === category) &&
      normalize(
        [s.group, s.name, ...s.rates.map((r) => r.name)].join(" "),
      ).includes(normalize(value)),
  );
  if (!items.length)
    return (
      <section
        className={prices ? "directory-empty price-layout" : "directory-empty"}
      >
        <div>
          <h2>{t(prices ? "before" : "waitingService")}</h2>
          <p>{t(prices ? "waitingPrice" : "empty")}</p>
          {prices && (
            <dl className="fee-notes">
              <div>
                <dt>
                  <Layers />
                  {t("unitHeading")}
                </dt>
                <dd>{t("units")}</dd>
              </div>
              <div>
                <dt>
                  <ScanLine />
                  {t("scopeHeading")}
                </dt>
                <dd>{t("scope")}</dd>
              </div>
            </dl>
          )}
        </div>
        {prices ? (
          <PriceMedia promotion={promotion} />
        ) : (
          <div className="dental-still">
            <Image
              loading="eager"
              fill
              alt=""
              src="/cham-soc.jpg"
              sizes="(max-width:767px) 92vw, 550px"
            />
          </div>
        )}
      </section>
    );
  const list = (
    <>
      <div className="directory-find">
        <label>
          <Search />
          <input
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            value={value}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        {groups.length > 1 && (
          <select
            className="field"
            aria-label={t("all")}
            value={category}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">{t("all")}</option>
            {groups.map((g) => (
              <option value={g} key={g}>
                {g}
              </option>
            ))}
          </select>
        )}
      </div>
      {!filtered.length && <p role="status">{t("none")}</p>}
      <div className={prices ? "rate-groups" : "treatment-list"}>
        {filtered.map((s) => (
          <article key={s.slug}>
            <a href={"/" + locale + "/dich-vu/" + s.slug}>
              {prices ? <BookOpen /> : <Stethoscope />}
              <div>
                <small>{s.group}</small>
                <h2>{s.name}</h2>
              </div>
            </a>
            {prices ? (
              <Rates name={s.name} rates={s.rates} />
            ) : (
              s.intro && <p>{s.intro}</p>
            )}
          </article>
        ))}
      </div>
    </>
  );
  return prices && promotion !== null ? (
    <div className="price-layout price-results">
      <div className="price-content">{list}</div>
      <PriceMedia promotion={promotion} />
    </div>
  ) : (
    list
  );
}
