// Custom Playwright fixture — injects an `actions` namespace into every test.
// All tests MUST require this fixture instead of @playwright/test directly.
//
// Action classes are loaded via safeRequire() so this fixture works on a fresh
// codebase. As you create new action files under `actions/`, register them
// below and they'll be available on the `actions` fixture in every spec.

const { test: base } = require("@playwright/test");

function safeRequire(modPath) {
  try {
    return require(modPath);
  } catch (e) {
    if (e && e.code === "MODULE_NOT_FOUND") return null;
    throw e;
  }
}

// ─── Register action classes here as you add them ──────────────
// Example:
//   const AuthActions = safeRequire("../../actions/AuthActions");
//   const NavActions   = safeRequire("../../actions/NavActions");

exports.test = base.extend({
  actions: async ({ page }, use) => {
    const actions = {};

    // Example:
    //   if (AuthActions) actions.auth = new AuthActions(page);
    //   if (NavActions)   actions.nav   = new NavActions(page);

    await use(actions);
  },

  /** Shorthand: register test-case result for Excel export */
  result: [async ({}, use) => {
    const ExcelWriter = safeRequire("../../utils/ExcelResultWriter");
    const writer = ExcelWriter ? ExcelWriter.getWriter() : null;

    await use({
      for: (sheetName, tcId, detail = "PASS") => {
        if (writer) {
          writer.write(sheetName, tcId, detail);
        }
      },
    });
  }, { auto: true }],
});
