import { alternatives } from "@/i18n/locales";
import Home from "@/ui/home";
export const metadata = { alternates: alternatives() };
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
  return <Home hidden={hidden} featured={featured} preview={preview} />;
}
