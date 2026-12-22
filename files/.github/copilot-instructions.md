# Playwright QA standards

These rules apply to every Copilot chat, agent and prompt in this repository.

## Stack and structure
- Playwright with TypeScript. Test runner is @playwright/test.
- Folder layout:
  - `tests/`        spec files, grouped by feature (registration, login, api)
  - `pages/`        page objects, one class per page or component
  - `fixtures/`     custom fixtures that create page objects and shared state
  - `test-data/`    static data and data builders
  - `utils/`        helpers (unique email generator, API client)
  - `playwright.config.ts`, `.env.example`, `.github/workflows/playwright.yml`

## Page Object Model (mandatory)
- Every page or component gets a class in `pages/`. Specs never contain raw locators.
- Locators are defined once in the page class as readonly properties.
- Page methods describe user actions (`register(user)`, `login(email, password)`).
  Assertions stay in the spec files, except small reusable `expectX()` helpers.
- Create page objects through fixtures in `fixtures/`, not with `new` in each test.

## Locators and waiting
- Preferred order: getByRole, getByLabel, getByPlaceholder, getByText, getByTestId.
  No CSS or XPath selectors unless nothing else works, and add a comment explaining why.
- Rely on Playwright auto-waiting and web-first assertions (`await expect(locator)...`).
- Never use `waitForTimeout` or fixed sleeps. Wait on a condition, URL, response or element state.

## Explore before writing (use the Playwright MCP tools)
- Before writing any test, walk through the flow on the live app with the Playwright MCP
  tools. Use the real labels, roles, messages and URLs you observe. Never guess them.
- Check network requests for API calls and use them to assert on status codes and bodies.
- Assert the application's exact text, including its typos. Do not "correct" them.

## Self-healing
- When a test fails, do not just retry. Reopen the page with the MCP tools, take a fresh
  snapshot, and work out whether the cause is a changed locator, a timing issue,
  a data problem or a real product bug.
- Fix locators and waits in the page object, then rerun the test.
- Never make a test pass by weakening or deleting an assertion, adding `.skip`,
  or catching errors silently. If the app is behaving wrongly, stop and report the defect.
- Stop after 3 repair attempts for the same failure and summarize what you found.

## Test design
- Each test is independent and can run alone, in any order, and in parallel.
  No test may depend on another test's data or state.
- One behavior per test. Name tests `<ID> <behavior>` (for example `REG-02 registers with valid data`).
- Tag tests: `@smoke`, `@regression`, `@api`. Use `test.describe` per feature.
- Traceability: when a test comes from a user story, add the story ID as an annotation
  (`{ annotation: { type: 'story', description: 'US-123' } }`) and cover every acceptance
  criterion with at least one test.
- Use `test.step` for readable reports on long flows.
- Cover positive, negative and boundary cases. Every test has meaningful assertions.
- Use API calls (the `request` fixture) to set up or clean up data. Reuse login state
  with `storageState` rather than logging in through the UI in every test.

## Test data
- Generate unique values per run (emails like `user+<timestamp>-<random>@example.com`).
- Passwords must meet the app's rules: a capital letter, a number and a special character.
- Keep data in `test-data/`. No credentials or secrets in code, specs or committed files.

## Configuration (local and CI)
- `playwright.config.ts` reads `BASE_URL` and other settings from environment variables,
  with local defaults loaded from `.env` (via dotenv). Commit `.env.example`, never `.env`.
- Use `baseURL` and relative URLs (`page.goto('/')`) in tests.
- Config settings:
  - `fullyParallel: true`
  - `forbidOnly: !!process.env.CI`
  - `retries: process.env.CI ? 2 : 0`
  - `workers: process.env.CI ? 2 : undefined`
  - `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'`
  - reporters: `html` plus `list` locally, plus `junit` and `github` on CI. Always add `allure-playwright`
    (results in `allure-results/`). View it with `npm run report:allure` then `npm run report:allure:open`.
  - sensible `timeout` and `expect.timeout`
  - projects for chromium by default. Add firefox and webkit only when asked.
- Tests must run headless with no manual steps, with plain `npx playwright test`.
  Never depend on MCP, Copilot or any AI tool at runtime.
- npm scripts: `test`, `test:smoke`, `test:headed`, `test:ui`, `report`, `lint`, `typecheck`.

## CI (GitHub Actions)
- Workflow steps: checkout, setup-node (with npm cache), `npm ci`,
  `npx playwright install --with-deps`, `npx playwright test`,
  then upload `playwright-report/` and `test-results/` as artifacts (`if: always()`).
- Pass `BASE_URL` and any credentials via repository variables and secrets.
- Run on pull requests and on a nightly schedule. Run `@smoke` on every pull request
  and the full suite nightly.

## Code quality
- Strict TypeScript. No `any`. Run `tsc --noEmit` and ESLint (with the Playwright
  plugin) before finishing.
- Small, readable functions, clear names, and no commented-out code.
- After generating or changing tests, run them (`npx playwright test <file>`),
  fix failures, and report which tests pass and which are flaky.
- Run new tests with `--repeat-each=3` to catch flakiness before finishing.
- Don't change the app under test, only the test code. Ask before installing new dependencies.

## Working agreements for agents
- Before finishing any task, run `npm run typecheck` and `npm run lint`. `npm run lint`
  also runs `scripts/check-rules.mjs`, which enforces the rules above mechanically.
  Fix what it reports. Never edit the checker or the ESLint config to make it pass.
- In an existing project, never overwrite files. Audit first, report the gaps, and
  apply changes only after the user approves them.
- `tests/seed.spec.ts` is the environment setup used by the Playwright planner, generator
  and healer agents. Keep it small and runnable. It is exempt from naming and tag rules.
- Report defects found in the app instead of working around them.
- Dependencies: when scaffolding a NEW project, the standard set is pre-approved:
  `@playwright/test`, `@types/node`, `typescript`, `dotenv`, `eslint`, `@eslint/js`,
  `typescript-eslint`, `eslint-plugin-playwright`. In an EXISTING project, ask before
  installing even these. Anything outside the set always needs approval.
