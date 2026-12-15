import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 2,
  fullyParallel: true,
  reporter: "list",
  timeout: 70000,
  expect: { timeout: 10000 },
  use: {
    baseURL: "http://127.0.0.1:3107",
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    reducedMotion: "reduce",
  },
  webServer: {
    command: "npm run test:server",
    url: "http://127.0.0.1:3107/vi",
    reuseExistingServer: false,
    timeout: 120000,
  },
});
