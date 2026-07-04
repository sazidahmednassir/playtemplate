---
name: add-page
description: >
  Generates a Playwright Page Object class from an app URL using the Playwright
  MCP server for live DOM inspection. Use when the user asks "add a page
  object", "create a page class", "generate a page for...", "create POM for...",
  or "discover elements on...".
---

# Add Page Object

Generates a Page Object class in `pages/<Name>Page.js` containing only
element locators — no business logic, no assertions.

## Workflow

1. **Navigate to the target page.** If the user gives a URL, use the MCP
   Playwright tools (`mcp_playwright_browser_navigate`) or
   `npx playwright open <url>` to open it live.
2. **Inspect the structure.** Run `mcp_playwright_browser_snapshot` to get
   the accessibility tree and identify what the page object should target.
   **Never guess a locator** — a selector invented from a screenshot or from
   memory of "how this kind of form usually looks" is the single most
   common reason a freshly generated test fails on its first run, because
   real markup rarely matches the mental template.
3. **Write the class** at `pages/<Name>Page.js`, starting from
   `assets/page.template.js`.
4. **Verify** with `node -c pages/<Name>Page.js` before handing off to
   `add-action` — a syntax typo caught here is free; caught after the
   action/spec layers are built on top of it, it's not.

## Rules

- **Locators ONLY** — no `fill()`, `click()`, `expect()`, or branching logic.
- **Locator priority**: `getByRole` > `getByLabel`/`getByPlaceholder` >
  `getByText` > `getByTestId` > CSS (last resort). No XPath, no `nth-child`,
  no generic class chains (`div > div > span`) — these encode DOM structure
  instead of meaning, so they break the moment someone reflows the layout,
  and they break silently (a timeout with no clue why).
- **Named methods**: `getEmailInput()`, `getSubmitButton()` — not
  `getField1()`.
- **Group locators** under comment headers when a screen has several
  logical sections.
- **No `@playwright/test` import** — a page object is a plain class; `page`
  arrives via the constructor.
- **Include a `path()` method** when the app uses client-side routing, so
  actions can navigate without hardcoding paths inline.
