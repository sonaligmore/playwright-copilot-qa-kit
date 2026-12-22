---
description: Diagnose and repair failing Playwright tests without weakening them
agent: agent
---

Failing tests to repair: ${input:target:Spec file, test name, or "all"}

Follow the Self-healing section of `.github/copilot-instructions.md`.

1. Run the tests and capture the failures.
2. For each failure, reopen the page with the Playwright MCP tools and take a fresh snapshot.
   Classify the cause: changed locator, timing, test data, or real product bug.
3. Fix locators and waits in the page object only. Rerun the test.
4. Never weaken or delete an assertion, add `.skip`, add a fixed wait, or swallow errors.
5. For a real product bug, stop and report it with steps, expected and actual results.
6. After 3 failed repair attempts on the same failure, stop and summarize what you found.
7. Finish with `npm run typecheck`, `npm run lint`, and `--repeat-each=3` on the repaired tests.
