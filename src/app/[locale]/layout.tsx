import { guestCopy } from "@/i18n/public";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { isLocale, labels, language } from "@/i18n/locales";
import { Header, QuickNav } from "@/ui/shared";
import { ConsultationProvider } from "@/ui/consultation";
import "../ocean.css";
import { directory } from "@/catalog/public";
import { getMessages } from "next-intl/server";
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { hidden, missing } = await directory();
  const ui = await guestCopy(locale);
  const messages = structuredClone(await getMessages());
  const intro = messages.intro as Record<string, string[]>;
  const omit = (...keys: string[]) => keys.forEach((k) => delete intro[k]);
  if (hidden.includes("guide") || hidden.includes("kien-thuc")) {
    messages.guide = {
      urgent: (messages.guide as Record<string, string>).urgent,
    };
    omit("read", "issue");
  }
  if (hidden.includes("visit")) omit("steps", "stepText", "waiting", "visit");
  if (hidden.includes("faq")) omit("questions", "answers", "faq");
  else if (hidden.includes("facilities")) {
    intro.questions.pop();
    intro.answers.pop();
  }
  if (hidden.includes("profile") || hidden.includes("bac-si"))
    omit("profile", "qualification", "primary", "owner", "consultation");
  if (hidden.includes("featured") || hidden.includes("dich-vu"))
    omit("items", "servicesText", "samples", "services", "scope");
  if (hidden.includes("estimate") || hidden.includes("bang-gia"))
    omit("price", "estimate", "fees");
  if (hidden.includes("contact") || hidden.includes("lien-he"))
    omit("contact", "map");
  return (
    <NextIntlClientProvider messages={messages}>
      <ConsultationProvider>
        <div lang={ui.used ? language[locale] : "vi"} className="guest">
          <Header hidden={hidden} />
          {locale !== "vi" && (ui.missing || missing) && (
            <p className="translation" lang={language[locale]}>
              {labels[locale].notice}
            </p>
          )}
          {children}
          <QuickNav />
        </div>
      </ConsultationProvider>
    </NextIntlClientProvider>
  );
}
