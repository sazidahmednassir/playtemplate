# Playwright E2E Automation Project

This is a **Playwright E2E automation framework** that uses a **3-layer Page Object Model (POM)** architecture:

1. **Pages** (`pages/`) — Page Object classes with element locators only
2. **Actions** (`actions/`) — Action classes with business logic / workflows
3. **Tests** (`tests/`) — Test spec files that orchestrate actions

The project is powered by **Claude Code skills** that help create, run, and maintain tests efficiently.

## Key Files

| File | Purpose |
|------|---------|
| `playwright.config.js` | Playwright configuration (browsers, reporters, timeouts) |
| `config/env.config.js` | Environment config loader (reads from `.env`) |
| `auth.setup.js` | Global auth setup for authenticated sessions |
| `tests/fixture/customfixture.js` | Custom Playwright fixture with action helpers |
| `utils/ExcelResultWriter.js` | Excel-based test case result exporter |
| `.mcp.json` | MCP server config (Playwright MCP for live DOM inspection) |

## Project Structure

```
playglobal/
├── .claude/skills/          # Claude Code agent skills (AI-powered helpers)
├── pages/                   # Page Object classes (element locators)
├── actions/                 # Action classes (business workflows)
├── tests/                   # Test spec files (*.spec.js)
│   └── fixture/             # Custom Playwright fixtures
├── config/                  # Environment configuration
├── utils/                   # Utility classes (Excel writer, helpers)
├── data/                    # Test data files
├── scripts/                 # Build/helper scripts
├── excel/                   # Excel test case workbooks & results
├── evidence/                # Test evidence (screenshots, logs)
├── docreport/               # Generated reports (DOCX, etc.)
└── test-results/            # Playwright test output
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm test` | Run all Playwright tests (serial mode) |
| `npm run test:parallel` | Run tests in parallel |
| `npm run test:headed` | Run tests with visible browser |
| `npm run smoke` | Run tests tagged `@smoke` |
| `npm run regression` | Run tests tagged `@regression` |
| `npm run report` | Show Playwright HTML report |
| `npm run pretest` | Clean Excel results before run |

## Convention: 3-Layer POM

```
┌─────────────────────────────────────────────────────────┐
│                     1. Page Objects                      │
│                   (pages/LoginPage.js)                   │
│            Element locators only — no logic              │
├─────────────────────────────────────────────────────────┤
│                     2. Action Classes                    │
│                   (actions/LoginActions.js)              │
│          Business workflows combining page methods       │
├─────────────────────────────────────────────────────────┤
│                     3. Test Specs                        │
│                  (tests/login.spec.js)                   │
│              Full test scenarios using actions           │
└─────────────────────────────────────────────────────────┘
```

## Getting Started

1. Copy `.env.example` → `.env` and fill in your app's URL and credentials
2. Run `npm install`
3. Run `npx playwright install chromium`
4. Run `npm test`

## Skills

This project includes Claude Code skills to automate common QA tasks:

- **add-page** — Generate page object classes from a URL
- **add-action** — Generate action classes
- **add-test** — Generate test specs
- **add-comments** — Add JSDoc documentation to pages/actions
- **setup-env** — One-command environment setup
- **run-tests** — Smart test execution with diagnostics
- **self-heal** — Fix broken locators using Playwright MCP
- **qa-workflow** — Full QA pipeline (analyze → generate → test → report)
- **doc-report** — Generate structured DOCX regression test reports
- **codebase-rules** — POM architecture conventions
- **project-reference** — Codebase overview for AI context
- **how-it-works** — Project guide
