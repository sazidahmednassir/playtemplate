---
name: qa-workflow
description: >
  Full QA pipeline: analyze the target app, plan test coverage, generate page
  objects, action classes, test specs, run tests, and generate reports.
  Use when the user asks "run full QA", "analyze and test", "complete QA
  pipeline", "QA workflow", "set up testing for my app", "full test suite",
  "regression suite", or "test the application".
---

# QA Workflow — Complete Testing Pipeline

End-to-end QA pipeline: analyze a target application, generate the full test suite, execute tests, and produce reports.

## Phase 1: Analysis

### 1.1 Understand the target application

Ask the user:
- What is the application URL / base URL?
- What are the key user flows? (login, registration, search, checkout, etc.)
- What roles exist? (admin, user, viewer, etc.)
- What test credentials are available?
- Is there an existing test suite or starting fresh?

### 1.2 Explore the application

Use MCP browser tools to navigate the app and understand page structure:

```bash
mcp_playwright_browser_navigate → <app URL>
mcp_playwright_browser_snapshot → inspect accessibility tree
```

Document the discovered pages and key elements.

### 1.3 Plan test coverage

Design a coverage matrix with feature areas, priority (P0/P1/P2), and tags (`@smoke`, `@regression`, `@baseline`).

| Feature Area | Priority | Tests | Tags |
|---|---|---|---|
| Authentication | P0 | Login, logout, password reset | @smoke, @baseline |
| ... | ... | ... | ... |

## Phase 2: Generation

For each feature area:

1. **Generate page objects** using the `add-page` skill for each unique page.
2. **Generate action classes** using the `add-action` skill for each workflow.
3. **Register actions** in `tests/fixture/customfixture.js`.
4. **Generate test specs** using the `add-test` skill.
5. **Add JSDoc** using the `add-comments` skill.

## Phase 3: Execution

### 3.1 Run smoke tests first

```bash
npx playwright test --grep @smoke
```

### 3.2 Run full regression

```bash
npx playwright test --grep @regression
```

### 3.3 Analyze failures

Use `self-heal` for locator issues. Update tests for assertion issues.

## Phase 4: Reporting

### 4.1 Generate evidence

- Collect screenshots from `evidence/`
- Collect trace files from `test-results/`

### 4.2 Generate HTML report

```bash
npx playwright show-report
```

### 4.3 Excel test matrix

There's no separate generation step: if the project maintains
`excel/Test-Cases.xlsx` as its TC source of truth, every spec already wrote
its result there during Phase 3 via the `result` fixture
(`utils/ExcelResultWriter.js`) — confirm the timestamped output landed in
`excel/results/`. If `excel/Test-Cases.xlsx` doesn't exist yet, this
project is using the plain-JS `data/testcases.js` inventory instead; there's
nothing to generate here.

## Phase 5: Handoff

Present the user with:
- Coverage summary (how many tests, what areas)
- Test results (pass/fail counts)
- Known issues discovered
- Recommendations for ongoing testing (CI pipeline, frequency)
