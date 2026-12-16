import type { Cmd } from "@/booking/rules";
export class RequestError extends Error {
  constructor(
    code: string,
    readonly question?: string,
  ) {
    super(code);
  }
}
export async function request<T>(data: Cmd, answer = ""): Promise<T> {
  try {
    const res = await fetch("/api/quan-tri", { cache: "no-store" });
    const { csrf } = await res.json();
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
