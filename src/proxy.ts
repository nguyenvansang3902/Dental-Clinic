import { NextResponse, type NextRequest } from "next/server";

import { isLocale, language, type Locale } from "./i18n/locales";
import { guestCopy } from "./i18n/public";
import original from "./i18n/original.json";
import { addressAvailable } from "./catalog/data";

async function unavailable(locale: Locale, host: string) {
  const { messages, used } = await guestCopy(locale, host);
  const escape = (v: string) =>
    v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return (
    '<!doctype html><html lang="' +
    (used ? language[locale] : "vi") +
    '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    escape(original.brand) +
    '</title><main style="margin:12vh auto;max-width:34rem;padding:1.5rem;font:1.1rem system-ui;color:#12232e"><h1>' +
    escape(messages.directory.gone) +
    '</h1><a style="color:#00758b" href="/' +
    locale +
    '">' +
    escape(messages.home) +
    "</a></main></html>"
  );
}

export async function proxy(request: NextRequest) {
  const dev = process.env.NODE_ENV === "development";
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    "manifest-src 'self'",
    "frame-ancestors 'none'",
    "form-action 'none'",
    "script-src 'self' 'nonce-" +
      nonce +
      "' 'strict-dynamic'" +
      (dev ? " 'unsafe-eval'" : ""),
    // Next takes the first directive starting with script-src to propagate the nonce.
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "font-src 'self'",
    "connect-src 'self'" +
      (dev
        ? " ws://127.0.0.1:" + (process.env.VTS_TEST === "1" ? "3107" : "3105")
        : ""),
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("x-path-locale", request.nextUrl.pathname.split("/")[1]);
  headers.set("content-security-policy", policy);
  headers.set("x-nonce", nonce);
  // A streamed notFound can otherwise send HTTP 200 before the page resolves.
  const [, locale, area, ...parts] = request.nextUrl.pathname.split("/");
  const missing =
    isLocale(locale) &&
    area &&
    !(await addressAvailable(
      area,
      parts,
      request.nextUrl.searchParams.get("dichVu"),
    ));
  const response = missing
    ? new NextResponse(
        await unavailable(locale, request.headers.get("host") ?? ""),
        {
          status: 404,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "private, no-store",
          },
        },
      )
    : NextResponse.next({ request: { headers } });
  if (request.nextUrl.protocol === "https:" && !dev)
    response.headers.set("Strict-Transport-Security", "max-age=31536000");
  if (
    /^\/(?:api|quan-tri|(?:vi|en|zh)\/(?:lich-hen|dat-lich))(?:\/|$)/.test(
      request.nextUrl.pathname,
    )
  )
    response.headers.set("Cache-Control", "private, no-store");
  for (const [k, v] of Object.entries({
    "Content-Security-Policy": policy,
    "Referrer-Policy": "no-referrer",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  }))
    response.headers.set(k, v);
  return response;
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|jpg|woff2)$).*)",
  ],
};
