---
name: self-heal
description: >
  Automatically fixes broken Playwright locators by using Playwright MCP to
  inspect the live DOM, find correct selectors, and update page objects.
  Use when the user says "fix this test", "locator is broken", "element not
  found", "timeout waiting for...", "selector doesn't work anymore", or
  tests fail with "Target closed", "Cannot locate", "No element found".
---

# Self-Heal — Fix Broken Locators

Automatically fixes broken Playwright locators by inspecting the live application DOM and finding correct selectors.

## When to Use

When a test fails with:
- `TimeoutError: locator.waitFor: Timeout`
- `Error: page.click: Target closed`
- `No element found for selector`
- `Cannot locate element`
- Any locator-related failure

## Workflow

### 1. Root Cause Analysis

First, run the failing test to get the exact locator error:

```bash
npx playwright test tests/<name>.spec.js
```

### 2. Navigate to the failing page

Use the MCP Playwright tools to navigate to the page where the element should be visible:

```
mcp_playwright_browser_navigate → <app URL>
```

### 3. Inspect the DOM snapshot

```
mcp_playwright_browser_snapshot → get full accessibility tree
```

### 4. Identify the correct locator

Find the element in the snapshot and determine its correct selector. Prefer:
- `getByRole` (best for buttons, links, headings)
- `getByLabel` (best for form inputs)
- `getByPlaceholder` (best for placeholder text inputs)
- `getByTestId` (if data-testid attributes exist)
- `getByText` (for unique visible text)
- `locator` with stable CSS selectors (last resort)

### 5. Update the page object

Use `replace_string_in_file` to fix the broken locator in the page object.

### 6. Verify the fix

```bash
npx playwright test tests/<name>.spec.js --headed
```

## Rules

- **Never guess selectors** — always inspect the actual DOM first.
- **Prefer resilient locators** — `getByRole`, `getByLabel`, `getByTestId` over brittle CSS.
- **Minimize changes — touch only `pages/`.** Never edit `actions/` or the
  spec for a locator failure: the whole reason the 3-layer split exists
  (see `how-it-works`) is that actions and specs never hold a raw locator,
  so a broken selector can only ever need a fix in one file. If fixing it
  seems to require touching another layer, it wasn't actually a locator
  failure — re-diagnose with `run-tests` instead of forcing it.
- **Verify the fix** — run the failing test afterward to confirm.
- If the page structure has changed significantly, regenerate the page object with `add-page`.
