---
name: how-it-works
description: >
  Explains the Playwright 3-Layer POM (Page Object Model) architecture,
  project structure, conventions, and how skills work together. Use this
  when the user asks "how does this project work", "explain the architecture",
  or "how do skills work together".
---

# Playwright E2E Framework — Architecture Overview

For naming conventions, tags, and DO/DON'T rules, see `codebase-rules` —
this skill covers the *why* and the *how the pieces fit together* instead.
For a file-by-file map of the repo, see `project-reference`.

## 3-Layer Page Object Model

This framework separates test logic into three distinct layers:

```
┌─────────────────────────────────────────────────────────┐
│                     1. PAGE OBJECTS                      │
│                   (pages/LoginPage.js)                   │
│                                                          │
│   - Element locators ONLY (getByRole, locator, etc.)    │
│   - Simple element accessors / convenience getters       │
│   - NO assertions, NO business logic                    │
│   - NO Playwright test imports                           │
│                                                          │
│   Example method:                                        │
│     getEmailInput() { return page.getByLabel("Email"); } │
├─────────────────────────────────────────────────────────┤
│                     2. ACTION CLASSES                    │
│                   (actions/LoginActions.js)              │
│                                                          │
│   - Business workflows composing page methods            │
│   - Multi-step operations (login, fill form, submit)    │
│   - Can contain assertions on action outcomes            │
│   - NO direct element locators                           │
│                                                          │
│   Example method:                                        │
│     async login(email, pass) {                           │
│       await this.page.goto(config.baseURL);              │
│       await this.loginPage.getEmailInput().fill(email);  │
│       await this.loginPage.getSubmitBtn().click();       │
│       await expect(dashboard).toBeVisible();             │
│     }                                                    │
├─────────────────────────────────────────────────────────┤
│                     3. TEST SPECS                        │
│                  (tests/login.spec.js)                   │
│                                                          │
│   - Test scenarios using action classes                  │
│   - Arrange / Act / Assert structure                    │
│   - Uses custom fixture for action injection             │
│   - No page objects imported directly                    │
│                                                          │
│   Example:                                               │
│     test("login works", async ({ actions }) => {         │
│       await actions.auth.login("user", "pass");          │
│     });                                                  │
└─────────────────────────────────────────────────────────┘
```

## Why 3 Layers?

| Layer | Responsibility | Benefit |
|-------|---------------|---------|
| **Page** | "Where is the element?" | UI changes only affect one file |
| **Action** | "What do we do?" | Reusable business workflows |
| **Test** | "What are we verifying?" | Readable, declarative scenarios |

This is also why `self-heal` only ever touches `pages/`: if actions never
hold a raw locator and specs never import a page object directly, a broken
selector can only ever require a fix in exactly one place.

## How Skills Work Together

Each skill has a single responsibility. Use them in sequence:

```
setup-env    →  add-page    →  add-action    →  add-test    →  run-tests
  │                │               │               │              │
  │                ▼               ▼               ▼              ▼
  │          Discovers        Wraps page       Creates        Executes tests
  │          elements via      methods into    specs using    with diagnostics
  │          MCP or spec      business flows   the actions
  ▼
  Bootstraps
  the project

self-heal  →  Fixes broken locators when tests fail
qa-workflow →  End-to-end: analyze → generate → test → report
```

## MCP Integration

The Playwright MCP server (`.mcp.json`) lets skills inspect the live
application DOM, enabling:

- **add-page** — Auto-generate page objects by examining real pages
- **self-heal** — Fix broken locators by finding correct selectors
- **qa-workflow** — Analyze the target app before writing tests

See `project-reference` for where `.mcp.json` and the other config files
live, and `codebase-rules` for naming/tag conventions once you're ready to
write code.
