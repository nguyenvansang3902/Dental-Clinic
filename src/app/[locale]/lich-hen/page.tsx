import OwnAppointment from "@/ui/appointment";
import { alternatives } from "@/i18n/locales";
import { getTranslations } from "next-intl/server";
export async function generateMetadata() {
  return {
    title: (await getTranslations())("mine"),
    alternates: alternatives("/lich-hen"),
  };
}
export default OwnAppointment;
