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
  searchParams: Promise<{ chon?: string; mau?: string }>;
}) {
  const { chon: v, mau } = await searchParams;
  const live =
    process.env.NODE_ENV === "development" &&
    process.env.VTS_ENV === "local" &&
    mau !== "gd2";
  return (
    <Booking
      services={live ? await catalog("guest") : undefined}
      initial={typeof v === "string" && /^[012]$/.test(v) ? Number(v) : -1}
    />
  );
}
