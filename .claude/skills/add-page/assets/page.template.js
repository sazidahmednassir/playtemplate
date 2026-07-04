// <Name>Page — Page Object for <description>
// Element locators only — no business logic, no assertions.

class <Name>Page {
  constructor(page) {
    this.page = page;
  }

  /** Route/URL fragment for this screen, if the app uses client-side routing. */
  path() {
    return "/<route>";
  }

  // ─── Locator methods ─────────────────────────────────────

  // get<ElementName>() { return this.page.getByRole("..."); }
  // get<ElementName>() { return this.page.getByLabel("..."); }
  // get<ElementName>() { return this.page.locator("..."); }
}

module.exports = <Name>Page;
