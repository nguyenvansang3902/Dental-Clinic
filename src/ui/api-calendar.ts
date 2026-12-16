import type { Cmd } from "@/booking/rules";
export class RequestError extends Error {
  constructor(
    code: string,
    readonly question?: string,
  ) {
    super(code);
  }
}
// Two simultaneous first reads must not install different browser cookies.
// Discard the binding immediately after bootstrap, including after a failure.
let starting: Promise<string> | undefined;
export function csrfForBrowser() {
  return (starting ??= fetch("/api/quan-tri", { cache: "no-store" })
    .then(async (res) => {
      if (!res.ok) throw new RequestError("unavailable");
      const { csrf } = await res.json();
      return csrf as string;
    })
    .finally(() => {
      starting = undefined;
    }));
}
export async function request<T>(data: Cmd, answer = ""): Promise<T> {
  try {
    const csrf = await csrfForBrowser();
    const response = await fetch("/api/lich", {
      method: "POST",
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        "x-vts-csrf": csrf,
        "x-answer": answer,
      },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) throw new RequestError(result.error, result.question);
    return result;
  } catch (e) {
    throw e instanceof RequestError ? e : new RequestError("unavailable");
  }
}
export const issue = (e: unknown) =>
  e instanceof RequestError ? e.message : "unavailable";
export function privatePath(l: string, key: string) {
  return "/" + l + "/lich-hen#" + key;
}
