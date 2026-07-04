---
name: run-tests
description: >
  Runs Playwright tests with smart diagnostics and failure analysis. Use when
  the user asks "run tests", "execute tests", "run the test suite",
  "run specific test", "run smoke tests", "run regression", or tests fail.
---

# Run Tests

Executes Playwright tests and provides smart diagnostics for failures.

## Execution Patterns

| User Request | Command |
|---|---|
| Run all tests | `npx playwright test` |
| Run specific file | `npx playwright test tests/<name>.spec.js` |
| Run @smoke tagged | `npx playwright test --grep @smoke` |
| Run @regression | `npx playwright test --grep @regression` |
| Run headed (visible) | `npx playwright test --headed` |
| Run with debug | `npx playwright test --debug` |
| Serial mode (default) | `npx playwright test` (workers=1) |
| Parallel mode | `npx playwright test --workers=4` |

## Order of Operations

1. **Run the requested tests** using the appropriate command.
2. **If tests fail**, examine the failure output. Look for:
   - **Locator errors** (`TimeoutError`, `NoSuchElementError`) → suggest the `self-heal` skill
   - **Auth errors** → check `.env` config and `auth.setup.js`
   - **Assertion errors** → review test logic vs. app behavior
3. **Analyze failure** with:
   - `cat test-results/html-report/index.html` — for HTML report
   - Check trace files in `test-results/` if traces are enabled
   - Check `evidence/` for screenshots
4. **Report results** to the user with clear pass/fail/error counts.

## Diagnostics Tips

- If all tests fail, suspect configuration (URL, auth, baseURL).
- If a locator fails, run the `self-heal` skill to fix it.
- If only specific assertions fail, the app behavior may have changed.
- Check `playwright.config.js` if workers/timeouts need adjusting.
- If the reporter output looks truncated or garbled rather than genuinely
  empty, that's a known `rtk` filtering quirk with Playwright's
  JSON/list reporters, not a test problem — see the "Command execution"
  note in `codebase-rules` for the `rtk proxy <command>` bypass.
