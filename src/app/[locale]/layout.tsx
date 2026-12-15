import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { isLocale, labels, language } from "@/i18n/locales";
import { Header, QuickNav } from "@/ui/shared";
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <NextIntlClientProvider>
      <div lang="vi" className="guest">
        <Header />
        {locale !== "vi" && (
          <p className="translation" lang={language[locale]}>
            {labels[locale].notice}
          </p>
        )}
        {children}
        <QuickNav />
      </div>
    </NextIntlClientProvider>
  );
}
