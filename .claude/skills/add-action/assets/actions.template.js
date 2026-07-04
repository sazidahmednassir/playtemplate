// <Name>Actions — Business workflows for <feature>
// Composes Page Object methods into reusable operations.
// Register this class in tests/fixture/customfixture.js

const { expect } = require("@playwright/test");
const <Name>Page = require("../pages/<Name>Page");

class <Name>Actions {
  constructor(page) {
    this.page = page;
    this.<name>Page = new <Name>Page(page);
  }

  // ─── Business methods ─────────────────────────────────────

  // async doSomething(param) {
  //   await this.<name>Page.getElement().fill(param);
  //   await this.<name>Page.getSubmitBtn().click();
  //   await expect(this.<name>Page.getSuccessMsg()).toBeVisible();
  // }
}

module.exports = <Name>Actions;
