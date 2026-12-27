import { defineConfig, devices } from "@playwright/test";

const PORT = 5199;
const isCheckServer = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: isCheckServer,
  reporter: "list",
  use: {
    // Most tests read the Chinese interface. Those for other languages choose their own.
    locale: "zh-CN",
    baseURL: `http://localhost:${PORT}`,
    // GitHub keeps these recordings, so a failure there can be examined.
    trace: isCheckServer ? "retain-on-failure" : "off",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    // The production build is tested, so a running development server does not interfere.
    command: `npx vite build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
