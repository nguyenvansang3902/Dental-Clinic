import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { authEnabled } from "./db";
import { dashboard } from "./service";
import type { View } from "./policy";
export async function requireView(view: View) {
  if (!authEnabled()) notFound();
  const cookie = (await cookies()).get("__Host-vts-session")?.value;
  const data =
    cookie && /^[\w-]{43}$/.test(cookie) ? await dashboard(cookie, view) : null;
  if (!data) redirect("/quan-tri/dang-nhap");
  if (data.denied) notFound();
  return data;
}
