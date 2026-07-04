---
name: setup-env
description: >
  One-command environment bootstrap for the Playwright E2E framework. Use
  when the user asks "set up the project", "install dependencies",
  "configure environment", "get started", or "bootstrap the project".
---

# Setup Environment

Use this skill when the user asks to set up or bootstrap the project. This skill performs a complete environment setup.

## Steps

### 1. Install npm dependencies

```bash
cd /home/nassir/Documents/playglobal
npm install
```

### 2. Create `.env` from template (if it doesn't exist)

```bash
cp -n .env.example .env 2>/dev/null || true
```

### 3. Install Playwright browsers

```bash
npx playwright install chromium
```

### 4. Create `.auth` directory for session storage

```bash
mkdir -p .auth
```

### 5. Verify setup

```bash
npx playwright test --dry-run
```

The user will need to edit `.env` with their target application's URL and credentials before running tests.
