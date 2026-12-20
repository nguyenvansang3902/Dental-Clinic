import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { alternatives, type Locale } from "../i18n/locales";

// Always use a configured origin. Never construct canonical URLs from request headers.
export function siteOrigin() {
  if (process.env.NODE_ENV === "development")
    return (
      "http://127.0.0.1:" + (process.env.VTS_TEST === "1" ? "3107" : "3105")
    );
  const base = process.env.VTS_PUBLIC_ORIGIN;
  if (
    process.env.VTS_ENV === "production" &&
    base &&
    /^https:\/\/[a-z0-9.-]+$/.test(base)
  )
    return new URL(base).origin;
  return "http://127.0.0.1:3106";
}
const ogLocale = { vi: "vi_VN", en: "en_US", zh: "zh_CN" };
export async function pageMetadata(
  path: string,
  title?: string,
  summary?: string,
): Promise<Metadata> {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations();
  const name = t("brand");
  const full =
    title && !title.includes(name)
      ? title + " · " + name
      : title || t("intro.first");
  const description = (summary || (title ? title + ". " : "") + t("intro.lead"))
    .replace(/\s+/gu, " ")
    .slice(0, 160)
    .trim();
  const canonical = siteOrigin() + "/" + locale + path;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical, ...alternatives(path) },
    openGraph: {
      type: "website",
      siteName: name,
      title: full,
      description,
      url: canonical,
      locale: ogLocale[locale],
      images: [{ url: siteOrigin() + "/ngoc-bien.webp", alt: t("intro.alt") }],
    },
  };
}
export function dentistSchema(locale: Locale, brand: string) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Dentist",
    "@id": siteOrigin() + "/#clinic",
    name: brand,
    url: siteOrigin() + "/" + locale,
    image: siteOrigin() + "/ngoc-bien.webp",
  }).replaceAll("<", "\\u003c");
}
