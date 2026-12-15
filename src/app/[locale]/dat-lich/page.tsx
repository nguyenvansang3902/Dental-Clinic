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
  searchParams: Promise<{ chon?: string }>;
}) {
  const v = (await searchParams).chon;
  return (
    <Booking
      initial={typeof v === "string" && /^[012]$/.test(v) ? Number(v) : -1}
    />
  );
}
