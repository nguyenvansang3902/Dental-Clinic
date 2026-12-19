import type { Target } from "./entries";
import original from "./original.json";

// Only the operator's loopback development server can preview bundled UI copy.
// Never include an editor's saved draft, catalog data, or an obsolete UI version.
export function previewEnabled(host: string | null) {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.VTS_ENV === "local" &&
    process.env.VTS_UI_PREVIEW === "1" &&
    process.env.VTS_TEST !== "1" &&
    (host === "127.0.0.1:3105" || host === "localhost:3105") &&
    original.version === 9
  );
}

export async function bundledCopy(locale: Target) {
  const copy: Record<string, string> =
    locale === "en"
      ? (await import("./draft-en.json")).default
      : (await import("./draft-zh.json")).default;
  return copy;
}
