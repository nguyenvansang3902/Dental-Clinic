import { requireView } from "@/auth/pages";
import Security from "@/ui/security";
import auth from "@/i18n/auth.json";
export const metadata = { title: auth.audit };
export default async function Page() {
  return <Security data={await requireView("audit")} />;
}
