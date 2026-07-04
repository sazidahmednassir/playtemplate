---
name: add-action
description: >
  Generates a Playwright Action class that wraps Page Object methods into
  reusable business workflows. Use when the user asks "add an action class",
  "create actions for...", "generate action for page...", or "add workflow...".
---

# Add Action Class

Generates an Action class in `actions/<Name>Actions.js` that composes page
object methods into meaningful business workflows.

## Workflow

1. **Read the corresponding page object** (`cat pages/<Name>Page.js`) to see
   what locators are available, and the fixture (`cat
   tests/fixture/customfixture.js`) to see the registration pattern.
2. **Write the class** at `actions/<Name>Actions.js`, starting from
   `assets/actions.template.js`.
3. **Register it in the fixture** — do this before handing off to `add-test`:

   ```javascript
   const <Name>Actions = safeRequire("../../actions/<Name>Actions");
   // inside test.extend's actions fixture body:
   if (<Name>Actions) actions.<name> = new <Name>Actions(page);
   ```

   Skipping this is the most common reason a new spec fails with
   `actions.<name> is undefined` — specs never import action classes
   directly, so if the fixture doesn't wire it in, nothing will.
4. **Verify**:
   ```bash
   node -c actions/<Name>Actions.js
   node -c tests/fixture/customfixture.js
   ```

## Rules

- **Instantiate the page object in the constructor** — an action never
  reaches for a raw locator itself, always through the page class. This is
  what keeps a locator fix confined to `pages/` later (see the `self-heal`
  skill): if actions never hold locators, a broken selector can never
  require touching `actions/` too.
- **`expect()` from `@playwright/test` is allowed here** — actions validate
  the outcome of the workflow they perform. Page objects never assert;
  actions may.
- **One responsibility per method** — don't combine unrelated workflows
  into one call.
- **Handle async/await correctly** — all Playwright interactions are async.
- **Return meaningful values** when useful (e.g. `true`/response data).
- **Add JSDoc** for public methods — see the `add-comments` skill.
