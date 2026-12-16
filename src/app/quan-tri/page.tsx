import Clinic from "@/ui/clinic";
import { catalog } from "@/booking/calendar";
import { redirect } from "next/navigation";
import { requireView } from "@/auth/pages";
import { StaffBar } from "@/ui/security";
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
  const data = await requireView("today");
  if (process.env.NODE_ENV !== "development") redirect("/quan-tri/bao-mat");
  const { default: Today } = await import("@/ui/today");
  const { default: admin } = await import("@/i18n/admin.json");
  const { mau } = await searchParams;
  return (
    <>
      <StaffBar data={data} />
      <NextIntlClientProvider locale="vi" messages={{ ...original, admin }}>
        {mau === "gd2" || mau === "trong" ? (
          <Today empty={mau === "trong"} />
        ) : (
          <Clinic
            owner={data.owner}
            services={await catalog()}
            pushKey={
              process.env.VTS_ENABLE_EXTERNAL_PUSH === "yes"
                ? process.env.VTS_PUSH_PUBLIC
                : undefined
            }
          />
        )}
      </NextIntlClientProvider>
    </>
  );
}
