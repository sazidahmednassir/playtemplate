---
name: add-comments
description: >
  Adds comprehensive JSDoc documentation to Page Object and Action classes.
  Use when the user asks "add comments", "document this file",
  "add JSDoc", "add documentation", or "document the page/action class".
---

# Add Comments / JSDoc Documentation

Adds JSDoc comments to Page Object and Action classes to improve IDE
intellisense and maintainability.

## Usage

The user can ask you to document a single file (e.g. "document
LoginPage.js"), an entire folder ("add comments to all pages"), or a
specific class/method.

Read [references/jsdoc-conventions.md](references/jsdoc-conventions.md) for
the exact class-level and method-level JSDoc format for both Page Objects
and Action classes before writing anything — the two layers use different
tag conventions (page methods document their return `Locator`; action
methods document `@param`/`@returns`/`@throws` since they're the layer that
actually does something).

## Rules

- Use `@param`, `@returns`, and `@throws` for all public action methods.
- Use `@class` for class-level JSDoc.
- Use `@type` or `@returns {import('...').Locator}` for page locator methods.
- Keep descriptions concise and meaningful — a comment that just restates
  the method name in prose isn't pulling its weight.
- **Don't change any code** — comments only. Use `replace_string_in_file`
  to insert JSDoc blocks without touching the logic beneath them.
