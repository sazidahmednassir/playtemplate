// <feature>.spec.js — test scenarios for <Feature Name>.
// Imports the custom fixture (never @playwright/test directly) so the
// `actions` and `result` fixtures are available.

const { test } = require("../tests/fixture/customfixture");
const { expect } = require("@playwright/test");
const config = require("../config/env.config");

// Must match a sheet/tab name in excel/Test-Cases.xlsx if Excel reporting is in use.
const SHEET = "<FeatureArea>";

test.describe("<Feature Name>", () => {

  test.beforeEach(async ({ page }) => {
    // Shared setup, e.g. navigate to the starting screen.
  });

  test("<test scenario> @<tag> <TC-ID>", async ({ actions, page, result }) => {
    // Arrange
    // ... set up test data / navigate to starting point

    // Act
    // ... call action methods

    // Assert — outcomes, not actions
    // ... verify expected outcomes

    result.for(SHEET, "<TC-ID>", "<past-tense outcome, e.g. Redirected to dashboard>");
  });

});
