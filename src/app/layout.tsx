import { siteOrigin } from "@/catalog/seo";
import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { language, type Locale } from "@/i18n/locales";
import original from "@/i18n/original.json";
import ChineseFonts from "./cjk";
import "./be-vietnam.css";
import "./globals.css";
import "./workspace.css";
import "./chat.css";
import "./catalog.css";
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: { default: original.brand, template: "%s · " + original.brand },
  robots: { index: false, follow: false },
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = (await getLocale()) as Locale;
  return (
    <html lang={language[locale]}>
      <body>
        {locale === "zh" && <ChineseFonts />}
        {children}
      </body>
    </html>
  );
}
