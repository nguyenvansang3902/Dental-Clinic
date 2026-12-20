import { NextRequest, NextResponse } from "next/server";
import { authEnabled, origin } from "./db";
import { csrf } from "./crypto";
export function read(req: NextRequest, key: string) {
  const val = req.cookies.get("__Host-vts-" + key)?.value;
  return val && /^[a-zA-Z0-9_-]{43}$/.test(val) ? val : "";
}
export function write(
  res: NextResponse,
  key: string,
  value: string,
  maxAge: number,
) {
  res.cookies.set("__Host-vts-" + key, value, {
    secure: true,
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge,
  });
}
export function valid(req: NextRequest) {
  return (
    authEnabled() &&
    (req.method === "GET" ||
      req.headers.get("sec-fetch-site") !== "cross-site") &&
    req.headers.get("host") === new URL(origin()).host &&
    !req.nextUrl.search
  );
}
export function bound(req: NextRequest, browser: string) {
  return csrf(browser, read(req, "session"), read(req, "grant"));
}

export async function body(req: Request, maxBytes = 8192) {
  if (!req.body || Number(req.headers.get("content-length")) > maxBytes) return;
  const reader = req.body.getReader(),
    decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0,
    text = "";
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    length += part.value.byteLength;
    if (length > maxBytes) {
      await reader.cancel();
      return;
    }
    text += decoder.decode(part.value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}
