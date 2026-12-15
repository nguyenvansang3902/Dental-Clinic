import { notFound } from "next/navigation";
import { authEnabled } from "@/auth/db";
import Login from "@/ui/login";
import auth from "@/i18n/auth.json";
export const metadata = { title: auth.begin };
export default function Page() {
  if (!authEnabled()) notFound();
  return <Login />;
}
