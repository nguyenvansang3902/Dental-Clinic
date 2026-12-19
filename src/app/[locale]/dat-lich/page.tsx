import { notFound } from "next/navigation";
import { catalog } from "@/booking/calendar";
import { alternatives } from "@/i18n/locales";
import { getTranslations } from "next-intl/server";
import { directory } from "@/catalog/public";
import Booking from "@/ui/booking";
export async function generateMetadata() {
  return {
    title: (await getTranslations())("book"),
    alternates: alternatives("/dat-lich"),
  };
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ chon?: string; dichVu?: string; mau?: string }>;
}) {
  const { chon: v, mau, dichVu } = await searchParams;
  const live =
    process.env.NODE_ENV === "development" &&
    process.env.VTS_ENV === "local" &&
    mau !== "gd2";
  const services = live ? await catalog("guest") : undefined;
  if (services) {
    const { services: list } = await directory();
    const needs = (await getTranslations("booking")).raw("needs") as string[];
    for (const s of services)
      s.name =
        s.choice === undefined
          ? (list.find((item) => item.id === s.id)?.name ?? s.name)
          : (needs[s.choice] ?? s.name);
  }
  if (dichVu && !services?.some((s) => s.slug === dichVu)) notFound();
  return (
    <Booking
      services={services}
      selectedSlug={dichVu}
      initial={typeof v === "string" && /^[012]$/.test(v) ? Number(v) : -1}
    />
  );
}
