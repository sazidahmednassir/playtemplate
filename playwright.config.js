// @ts-check
const { defineConfig } = require("@playwright/test");
const config = require("./config/env.config");

const isParallel = process.env.PARALLEL === "true";

module.exports = defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.js",

  fullyParallel: isParallel,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 120000,
  workers: isParallel ? 4 : 1,

  reporter: [
    ["list"],
    ["allure-playwright"],
    ["json", { outputFile: "evidence/results.json" }],
    ["html", { outputFolder: "test-results/html-report" }],
  ],

  use: {
    baseURL: config.baseURL,
    actionTimeout: 80000,
    trace: "on",
    headless: true,
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        viewport: null,
        launchOptions: {
          args: ["--start-maximized", "--window-size=1920,1200"],
        },
      },
    },
  ],

  /* Global setup for authenticated sessions */
  globalSetup: require.resolve("./auth.setup.js"),
});
