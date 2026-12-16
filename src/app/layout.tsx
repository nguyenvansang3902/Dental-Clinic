import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { language, type Locale } from "@/i18n/locales";
import original from "@/i18n/original.json";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/noto-sans-sc/400.css";
import "./globals.css";
import "./workspace.css";
import "./chat.css";
import "./catalog.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NODE_ENV === "development"
      ? "http://127.0.0.1:3105"
      : "http://127.0.0.1:3106",
  ),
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
      <body>{children}</body>
    </html>
  );
}
