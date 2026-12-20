import type { MetadataRoute } from "next";
import { sections, postArea } from "@/catalog/contracts";
import { published } from "@/catalog/data";
import { siteOrigin } from "@/catalog/seo";
import { language, locales } from "@/i18n/locales";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await published("");
  const paths = [
    "",
    ...sections.filter((s) => !content.hidden.includes(s)).map((s) => "/" + s),
    ...content.services.map((s) => "/dich-vu/" + s.slug),
    ...content.articles.map((p) => "/" + postArea(p.category) + "/" + p.slug),
  ];
  return paths.flatMap((path) => {
    const url = (locale: string) => siteOrigin() + "/" + locale + path;
    const languages = Object.fromEntries(
      locales.map((l) => [language[l], url(l)]),
    );
    return locales.map((l) => ({ url: url(l), alternates: { languages } }));
  });
}
