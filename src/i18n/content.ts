import original from "./original.json";
export type ReviewedCopy = {
  status: "REVIEWED" | "DRAFT" | "OUTDATED";
  source: number;
  content: typeof original;
};
export function selectMessages(translated?: ReviewedCopy) {
  return translated?.status === "REVIEWED" &&
    translated.source === original.version
    ? translated.content
    : original;
}
