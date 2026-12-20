import vi from "./vi.json";
import zh from "./zh.json";
import en from "./en.json";
export const locales = ["vi", "en", "zh"] as const;
export type Locale = (typeof locales)[number];
export const labels = { vi, en, zh };
export const flags = { vi: "vn", en: "us", zh: "cn" };
export const language = { vi: "vi", en: "en-US", zh: "zh-CN" };
export function isLocale(v: string): v is Locale {
  return locales.some((l) => l === v);
}
export function alternatives(path = "") {
  return {
    languages: Object.fromEntries(
      locales.map((l) => [language[l], "/" + l + path]),
    ),
  };
}
