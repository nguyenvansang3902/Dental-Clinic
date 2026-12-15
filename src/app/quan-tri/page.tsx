import { notFound } from "next/navigation";
import "./admin.css";
import { NextIntlClientProvider } from "next-intl";
import original from "@/i18n/original.json";
export const metadata = {
  title: original.today,
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ mau?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { default: Today } = await import("@/ui/today");
  const { default: admin } = await import("@/i18n/admin.json");
  return (
    <NextIntlClientProvider locale="vi" messages={{ ...original, admin }}>
      <Today empty={(await searchParams).mau === "trong"} />
    </NextIntlClientProvider>
  );
}
