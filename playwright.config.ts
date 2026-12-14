import { defineConfig } from "@playwright/test";
const deployed = process.env.BASE_URL;
const baseURL = deployed || "http://127.0.0.1:3190";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  retries: 0,
  use: { baseURL, browserName: "chromium" },
  webServer: deployed
    ? undefined
    : {
        command: "npm start -- -H 127.0.0.1 -p 3190",
        url: baseURL,
        timeout: 45000,
      },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 830 } } },
  ],
});
