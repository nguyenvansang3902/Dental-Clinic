import OwnAppointment from "@/ui/appointment";
import { pageMetadata } from "@/catalog/seo";
import { getTranslations } from "next-intl/server";
export async function generateMetadata() {
  return pageMetadata("/lich-hen", (await getTranslations())("mine"));
}
export default OwnAppointment;
