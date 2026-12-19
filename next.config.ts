import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
const config: NextConfig = {
  ...(process.env.VTS_TEST === "1" && process.env.NODE_ENV === "development"
    ? {
        distDir: ".next-checks",
        typescript: { tsconfigPath: "tsconfig.checks.json" },
      }
    : {}),
  serverExternalPackages: ["argon2", "@prisma/adapter-mariadb", "mediabunny"],
  agentRules: false,
  experimental: { agentUpgrade: false, proxyClientMaxBodySize: "121mb" },
  // Deliver the translated title and language links with the first render.
  htmlLimitedBots: /.*/,
  devIndicators: false,
  poweredByHeader: false,
  images: {
    localPatterns: [
      { pathname: "/cham-soc.jpg", search: "" },
      { pathname: "/ngoc-bien.webp", search: "" },
    ],
  },
};
export default createNextIntlPlugin("./src/i18n/request.ts")(config);
