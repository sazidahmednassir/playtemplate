---
name: codebase-rules
description: >
  Reference for Playwright E2E framework architecture conventions and coding
  standards. Provides the POM rules, fixture patterns, and best practices.
  Use when the user asks "what are the rules", "codebase conventions",
  "architecture rules", "POM rules", "coding standards", or when checking
  if code follows conventions.
---

# Codebase Rules — POM Architecture & Conventions

This is the canonical source for naming, tagging, and DO/DON'T conventions —
other skills (`how-it-works`, `project-reference`, `add-page`, `add-action`,
`add-test`) link here instead of repeating these tables. For *why* the
3-layer split exists and how the skills chain together, see `how-it-works`;
for a file-by-file map of the repo, see `project-reference`.

## 3-Layer Separation

| Layer | Directory | Responsibility |
|---|---|---|
| **Page Object** | `pages/` | Element locators ONLY |
| **Action Class** | `actions/` | Business logic / workflows |
| **Test Spec** | `tests/` | Test scenarios & assertions |

## Page Object Rules

### DO
- ✅ Contain ONLY element locator methods
- ✅ Use `getByRole` as primary locator strategy
- ✅ Use `getByLabel` for form inputs
- ✅ Use `getByTestId` when `data-testid` attributes exist
- ✅ Use descriptive method names: `getEmailInput()`, `getSubmitButton()`
- ✅ Group related locators with section comments
- ✅ Keep one "page" per screen or component
- ✅ Return Locator objects from methods

### DON'T
- ❌ No business logic (`if/else`, loops, complex logic)
- ❌ No assertions (`expect`)
- ❌ No Playwright test imports (`@playwright/test`)
- ❌ No direct `fill()`, `click()`, `press()` calls
- ❌ No brittle CSS selectors (`div > div > span`)
- ❌ No `nth-child` or index-based selectors
- ❌ No hardcoded URLs or credentials

## Action Class Rules

### DO
- ✅ Compose page object methods into business workflows
- ✅ Import `@playwright/test` expect for outcome validation
- ✅ Handle async/await correctly
- ✅ Add JSDoc for public methods
- ✅ Return meaningful values when useful
- ✅ Register in `tests/fixture/customfixture.js`

### DON'T
- ❌ No direct locator definitions (use page objects)
- ❌ No test-scenario-level logic (that belongs in spec files)
- ❌ No UI state that persists across unrelated tests

## Test Spec Rules

### DO
- ✅ Import from `../tests/fixture/customfixture` (not `@playwright/test`)
- ✅ Use `test.describe` for grouping
- ✅ Use `test.beforeEach` for shared setup
- ✅ Tag tests: `@smoke`, `@regression`, `@baseline`
- ✅ Keep tests fully independent (no shared state)
- ✅ Use descriptive test names
- ✅ Use `actions` fixture for all business operations

### DON'T
- ❌ No direct use of page objects in tests (use actions)
- ❌ No `test.describe.serial` unless absolutely necessary
- ❌ No test interdependencies
- ❌ No hardcoded waits (`page.waitForTimeout`)
- ❌ No sensitive data in test code

## Locator Priority (best → worst)

1. `getByRole('button', { name: 'Submit' })` — accessible roles
2. `getByLabel('Email')` — form labels
3. `getByPlaceholder('Enter email')` — placeholder text
4. `getByTestId('submit-btn')` — data-testid attributes
5. `getByText('Click here')` — visible text
6. `locator('.class-name')` — CSS (only if stable/unique)
7. `locator('#id')` — ID (only if stable, not auto-generated)

## File Naming

| Artifact | Pattern | Example |
|---|---|---|
| Page Object | `PascalCasePage.js` | `LoginPage.js` |
| Action Class | `PascalCaseActions.js` | `LoginActions.js` |
| Test Spec | `kebab-case.spec.js` | `login.spec.js` |

## Custom Fixture Pattern

All action classes are injected into tests via the custom fixture. The fixture uses `safeRequire()` so tests don't break if an action file doesn't exist yet.

**File**: `tests/fixture/customfixture.js`

```javascript
// Pattern for adding a new action:
// 1. const MyActions = safeRequire("../../actions/MyActions");
// 2. In test.extend: if (MyActions) actions.my = new MyActions(page);
```

## Environment Config

All environment variables are loaded via `config/env.config.js` and accessed through the config object — never `process.env` directly in tests or actions.

```javascript
const config = require("../config/env.config");
// config.baseURL, config.user.email, config.user.password
```

## Test Tags

| Tag | Purpose | Frequency |
|---|---|---|
| `@smoke` | Critical path checks | Every commit |
| `@regression` | Full feature coverage | Pre-release |
| `@baseline` | Acceptance criteria | Release sign-off |

## Excel Reporting

Test results can be written to Excel matrices via `utils/ExcelResultWriter.js`:

```javascript
// In a test:
result.for("SheetName", "TC-01", "PASS");
```

## Command execution — `rtk` wrapper

This developer's environment runs shell commands through `rtk`, a
token-optimized CLI proxy (60-90% savings on routine `git`/`npm`/test
commands) — a Claude Code hook rewrites plain commands transparently (e.g.
`git status` → `rtk git status`) at zero extra token cost, so the example
commands in these skills don't need to hardcode an `rtk` prefix themselves.

One thing worth knowing when running or debugging Playwright test output in
this environment: `rtk`'s output filtering can truncate or reformat
`npx playwright test`'s reporter output in ways that hide the detail you
need (this has been observed with the JSON/list reporters specifically). If
a test's pass/fail output looks incomplete, garbled, or you need the exact
raw text, re-run the same command through `rtk proxy <command>` to bypass
filtering — e.g. `rtk proxy npx playwright test --grep "AUTH-01"`.
