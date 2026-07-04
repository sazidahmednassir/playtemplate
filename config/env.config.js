// Environment configuration — loads .env into a shared config object.
// All tests and actions read credentials and URLs from here, never from
// hardcoded strings or process.env directly.
//
// Usage:
//   const cfg = require("../config/env.config");
//   await page.goto(cfg.baseURL);

require("dotenv").config();

const config = {
  /** Full login URL of the target application */
  baseURL: process.env.BASE_URL,

  /** App root URL (e.g. for navigation after login) */
  appBaseURL: process.env.APP_BASE_URL || process.env.BASE_URL,

  /** Primary test user credentials */
  user: {
    email: process.env.USER_EMAIL,
    password: process.env.USER_PASSWORD,
  },

  /** Additional role credentials (optional) */
  admin: {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  },

  user2: {
    email: process.env.USER2_EMAIL,
    password: process.env.USER2_PASSWORD,
  },

  /** Path for Playwright authenticated session storage */
  authStatePath: process.env.AUTH_STATE_PATH || ".auth/state.json",
};

module.exports = config;
