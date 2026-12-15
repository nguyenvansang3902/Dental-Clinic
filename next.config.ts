import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  poweredByHeader: false,
  images: { localPatterns: [{ pathname: "/cham-soc.jpg", search: "" }] },
};
export default createNextIntlPlugin("./src/i18n/request.ts")(config);
