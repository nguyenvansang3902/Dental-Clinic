import { NextIntlClientProvider } from "next-intl";
import original from "@/i18n/original.json";
import auth from "@/i18n/auth.json";
import "./admin.css";
import "./identity.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <NextIntlClientProvider locale="vi" messages={{ ...original, auth }}>
      {children}
    </NextIntlClientProvider>
  );
}
