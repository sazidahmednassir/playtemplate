// Global setup — runs once before all tests.
// Performs a one-time login, saves browser storage state to disk so
// every subsequent test starts authenticated.
//
// Usage:
//   playwright.config.js → globalSetup: require.resolve("./auth.setup.js")

const { chromium } = require("@playwright/test");
const config = require("./config/env.config");

async function globalSetup() {
  if (!config.baseURL) {
    console.log("[auth.setup] No BASE_URL configured — skipping auth setup.");
    return;
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto(config.baseURL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForLoadState("networkidle");

    // Attempt login if credentials are provided
    if (config.user.email && config.user.password) {
      // Common login form selectors — override in project-specific auth if needed
      const emailInput = page.locator('input[type="email"], input[name="username"], input[name="email"]').first();
      const passwordInput = page.locator('input[type="password"]').first();
      const submitBtn = page.locator('button[type="submit"], input[type="submit"]').first();

      if (await emailInput.isVisible({ timeout: 5000 }).catch(() => false)) {
        await emailInput.fill(config.user.email);
        await passwordInput.fill(config.user.password);
        await submitBtn.click();
        await page.waitForLoadState("networkidle");
      }
    }

    await context.storageState({ path: config.authStatePath });
    console.log(`[auth.setup] Session saved to ${config.authStatePath}`);
  } catch (err) {
    console.warn(`[auth.setup] Warning: ${err.message}`);
    // Save whatever state we have
    await context.storageState({ path: config.authStatePath }).catch(() => {});
  } finally {
    await browser.close();
  }
}

module.exports = globalSetup;
