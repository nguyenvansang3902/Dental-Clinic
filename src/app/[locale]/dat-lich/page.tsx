import { notFound } from "next/navigation";
import { catalog } from "@/booking/calendar";
import { alternatives } from "@/i18n/locales";
import original from "@/i18n/original.json";
import Booking from "@/ui/booking";
export const metadata = {
  title: original.book,
  alternates: alternatives("/dat-lich"),
};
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
  if (dichVu && !services?.some((s) => s.slug === dichVu)) notFound();
  return (
    <Booking
      services={services}
      selectedSlug={dichVu}
      initial={typeof v === "string" && /^[012]$/.test(v) ? Number(v) : -1}
    />
  );
}
