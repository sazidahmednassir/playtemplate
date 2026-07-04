---
name: project-reference
description: >
  Provides a comprehensive map of the Playwright E2E framework codebase for
  AI context. Lists every file and its purpose. Use when the user wants
  an overview of the repository, needs context, or asks "what's in the
  codebase", "give me project reference", "show me the project structure",
  or "what files exist".
---

# Project Reference — Codebase Map

For the *why* behind this structure and how the skills chain together, see
`how-it-works`. For naming/tagging conventions, see `codebase-rules`. This
skill is purely the file-by-file map.

## Root Configuration

| File | Purpose |
|---|---|
| `package.json` | npm dependencies & scripts |
| `playwright.config.js` | Playwright global configuration |
| `.env.example` | Environment variable template |
| `.mcp.json` | Playwright MCP server config |
| `auth.setup.js` | Global authentication setup |
| `CLAUDE.md` | Agent instructions & project overview |
| `.gitignore` | Ignored files |

## Config

| File | Purpose |
|---|---|
| `config/env.config.js` | Loads and exposes `.env` variables |

## Pages (`pages/`)

Page Object classes. Each file represents one screen or component and contains ONLY element locators.

| File | Purpose |
|---|---|
| *(empty)* | Create page objects with the `add-page` skill |

## Actions (`actions/`)

Action classes. Each file composes page methods into business workflows.

| File | Purpose |
|---|---|
| *(empty)* | Create action classes with the `add-action` skill |

## Tests (`tests/`)

Test spec files. Each `*.spec.js` contains test scenarios.

### Fixture

| File | Purpose |
|---|---|
| `tests/fixture/customfixture.js` | Custom Playwright fixture injecting action helpers |

## Utilities

| File | Purpose |
|---|---|
| `utils/ExcelResultWriter.js` | Writes test results to Excel workbooks |

## Data

| File | Purpose |
|---|---|
| `data/testcases.js` | Test case definitions & metadata |

## Scripts

| File | Purpose |
|---|---|
| `scripts/generateDocReport.js` | DOCX regression report generator — see `doc-report` |

## Reports & Evidence

| Directory | Purpose |
|---|---|
| `docreport/` | Generated documentation reports (e.g. DOCX) |
| `evidence/` | Test screenshots, logs, output files |
| `excel/results/` | Excel test result exports |
| `test-results/` | Playwright HTML report output |

## Skills (`.claude/skills/`)

| Skill | Description |
|---|---|
| `how-it-works` | Architecture & project overview |
| `setup-env` | One-command environment bootstrap |
| `add-page` | Page object generation |
| `add-action` | Action class generation |
| `add-test` | Test spec generation |
| `add-comments` | JSDoc documentation |
| `run-tests` | Test execution & diagnostics |
| `self-heal` | Broken locator auto-fix |
| `qa-workflow` | Full QA pipeline |
| `doc-report` | DOCX regression test report generation |
| `codebase-rules` | Architecture conventions |
| `project-reference` | This codebase map |

## CI/CD

| File | Purpose |
|---|---|
| `.github/workflows/playwright.yml` | GitHub Actions workflow |
