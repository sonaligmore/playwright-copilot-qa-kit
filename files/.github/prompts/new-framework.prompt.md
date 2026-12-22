---
description: Set up the standard Playwright framework in this project
agent: agent
---

Set up the standard Playwright framework in this workspace.

1. Check which standard files already exist (see the folder layout and Configuration
   sections in `.github/copilot-instructions.md`). List what is present and what is missing.
2. If `playwright.config.ts` is missing, this is a new project. Tell me to run
   `node <kit-path>/install.mjs .` in the terminal. For a new project, the standard dependency
   set (`@playwright/test`, `typescript`, `dotenv`, ESLint, `typescript-eslint`,
   `eslint-plugin-playwright`, `@types/node`) is pre-approved. Ask before adding anything else.
3. If the config exists, do not change files. Produce an audit report instead:
   one row per standard (pass, partial or missing) with the exact change you propose.
   Wait for my approval before editing.
4. After setup, run `npm run typecheck`, `npm run lint` and `npx playwright test --list`.
   Report the results, and anything that still needs my input (for example `BASE_URL`).
