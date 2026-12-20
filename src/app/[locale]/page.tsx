import { dentistSchema, pageMetadata } from "@/catalog/seo";
import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import Home from "@/ui/home";
export async function generateMetadata() {
  return pageMetadata("");
}
import { directory } from "@/catalog/public";
export default async function Start() {
  const { services, rates, hidden } = await directory();
  const featured = hidden.includes("featured")
    ? []
    : services
        .slice(0, 3)
        .map(({ slug, name, group }) => ({ slug, name, group }));
  const preview = hidden.includes("estimate")
    ? []
    : rates.filter((r) => r.amount).slice(0, 3);
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const schema = dentistSchema(
    (await getLocale()) as Locale,
    (await getTranslations())("brand"),
  );
  return (
    <>
      <script type="application/ld+json" nonce={nonce}>
        {schema}
      </script>
      <Home hidden={hidden} featured={featured} preview={preview} />
    </>
  );
}
