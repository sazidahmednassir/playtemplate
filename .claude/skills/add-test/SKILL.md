---
name: add-test
description: >
  Generates a Playwright test spec file from existing page objects and action
  classes. Use when the user asks "add a test", "create a test spec",
  "write a test for...", "generate test cases", or "add e2e test".
---

# Add Test Spec

Generates a `*.spec.js` file under `tests/` following the 3-layer POM pattern.

## Workflow

1. **Understand what the user wants to test.** If vague, ask: what
   feature/flow, positive/negative/edge case, and which tag
   (`@smoke`/`@regression`/`@baseline`)?
2. **Check for existing coverage first** — `grep` the feature name in
   `tests/` and `data/testcases.js` before writing anything. If it's
   already covered, don't duplicate it; if only part of it is missing,
   generate only the missing part. The next TC id in an area is always
   `max(existing) + 1` — never reuse a gap.
3. **Read the relevant page and action files** (`ls pages/ actions/`,
   `cat actions/<name>Actions.js`) to see what's available to call.
4. **Write the spec** at `tests/<feature>.spec.js`, starting from
   `assets/spec.template.js`. It already wires in the pieces that are easy
   to forget:
   - Imports `test` from `../tests/fixture/customfixture` — never
     `@playwright/test` directly, since that bypasses the `actions` and
     `result` fixtures.
   - Declares a `SHEET` constant and calls `result.for(SHEET, tcId, detail)`
     at the end of each test. A test that passes in the terminal but never
     calls this leaves a blank cell in the Excel/DOCX report, which a
     reviewer reads as "this was never run" — see the `doc-report` and
     `run-tests` skills.
5. **Verify** in isolation: `npx playwright test tests/<name>.spec.js`.

## Rules

- Use the `actions` fixture for business-logic operations; use `page`
  directly **only** for one-off assertions that don't belong in an action
  (e.g. `expect(page.locator(...)).toBeVisible()`).
- Tag every test `@smoke`, `@regression`, or `@baseline`.
- Use `test.describe` for grouping and `test.beforeEach` for shared setup.
- Keep tests independent — no `test.describe.serial` unless truly
  unavoidable, no shared mutable state, no assumption about execution order.
