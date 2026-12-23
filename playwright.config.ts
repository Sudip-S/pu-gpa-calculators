import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3124";
export default defineConfig({
  testDir: "./tests",
  outputDir: "./.next/browser-results",
  use: { baseURL, browserName: "chromium" },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3124",
    url: baseURL,
  },
});
