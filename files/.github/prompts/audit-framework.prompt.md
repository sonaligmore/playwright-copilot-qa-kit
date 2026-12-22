---
description: Audit an existing Playwright project against the team standards (read-only)
agent: agent
---

Audit this project against `.github/copilot-instructions.md`. Make no edits.

Check structure, page objects and fixtures, locator quality, waits, test naming and tags,
test independence, test data, `playwright.config.ts` values, npm scripts, CI workflow,
ESLint and TypeScript strictness. Run `npm run typecheck` and `npm run lint` if they exist.

Output one table: Standard | Status (pass, partial, missing) | Evidence (file and line) |
Proposed change. Group by severity. Finish with a short ordered fix plan and ask which
items I want you to apply.
