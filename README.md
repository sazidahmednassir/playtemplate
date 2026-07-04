# Playwright E2E Automation Framework

An AI-assisted, production-grade **Playwright E2E automation framework** built with the **3-Layer Page Object Model** architecture. Designed to be project-agnostic — easily adaptable to any web application.

## Features

- 🤖 **AI-Assisted** — Claude Code skills scaffold pages, actions, and tests
- 🏗️ **3-Layer POM** — Clean separation of locators, business logic, and tests
- 🔐 **Global Auth** — One-time login with storage-state persistence
- 📊 **Excel Reporting** — Auto-populates test case matrices with results
- 🔧 **Self-Healing** — Skill-powered locator auto-fix via Playwright MCP
- 🧪 **Smart Fixtures** — Custom action injection via Playwright fixtures
- 📈 **Allure + HTML Reports** — Dual reporting for CI and local debugging
- 🔄 **CI Ready** — GitHub Actions workflow included

## Quick Start

```bash
# 1. Clone and install
git clone <your-repo>
cd playglobal
npm install
npx playwright install chromium

# 2. Configure environment
cp .env.example .env
# Edit .env with your app URL and credentials

# 3. Run tests
npm test
```

## Architecture

```
pages/LoginPage.js          # Element locators only
actions/LoginActions.js     # Business logic / workflows
tests/login.spec.js         # Test scenarios
```

Each layer has a single responsibility. **Pages never assert, Actions never locate elements directly, Tests orchestrate.**

## Available Skills

| Skill | Purpose |
|-------|---------|
| `add-page` | Generate page objects from app URLs |
| `add-action` | Generate action classes from page objects |
| `add-test` | Generate test specs |
| `add-comments` | Add JSDoc to page/action classes |
| `setup-env` | One-command environment bootstrap |
| `run-tests` | Run tests with smart diagnostics |
| `self-heal` | Auto-fix broken Playwright locators |
| `qa-workflow` | Full QA pipeline automation |
| `doc-report` | Generate structured DOCX regression test reports |
| `how-it-works` | Architecture guide |
| `codebase-rules` | POM conventions reference |
| `project-reference` | Codebase overview for AI |

## License

MIT
