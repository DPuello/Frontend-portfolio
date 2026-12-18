import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/portfolio",
  timeout: 45000,
  use: { baseURL: "http://127.0.0.1:3244", browserName: "chromium", channel: "chrome", trace: "retain-on-failure" },
  webServer: {
    command: "npm run start -- -p 3244",
    url: "http://127.0.0.1:3244",
    reuseExistingServer: false,
    timeout: 60000,
  },
});
