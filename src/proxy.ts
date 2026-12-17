import { NextResponse, type NextRequest } from "next/server";

import { isLocale } from "./i18n/locales";
import original from "./i18n/original.json";
import { addressAvailable } from "./catalog/data";

export async function proxy(request: NextRequest) {
  const dev = process.env.NODE_ENV === "development";
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'none'",
    "script-src 'self' 'nonce-" +
      nonce +
      "' 'strict-dynamic'" +
      (dev ? " 'unsafe-eval'" : ""),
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
        '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
          original.brand +
          '</title><main style="margin:12vh auto;max-width:34rem;padding:1.5rem;font:1.1rem system-ui;color:#12232e"><h1>' +
          original.directory.gone +
          '</h1><a style="color:#00758b" href="/' +
          locale +
          '">' +
          original.home +
          "</a></main></html>",
        {
          status: 404,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "private, no-store",
          },
        },
      )
    : NextResponse.next({ request: { headers } });
  if (/^\/(?:api\/)?quan-tri(?:\/|$)/.test(request.nextUrl.pathname))
    response.headers.set("Cache-Control", "private, no-store");
  for (const [k, v] of Object.entries({
    "Content-Security-Policy": policy,
    "Referrer-Policy": "no-referrer",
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
