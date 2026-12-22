# Playwright QA Kit for GitHub Copilot in VS Code

This kit replaces the long rules prompt you paste into every new Playwright project.

---
**Problem:** 
Every new Playwright project meant re-pasting the same long prompt into an AI assistant to get consistent structure, locators, config and CI.
**Solution:** 
This kit installs those standards once per project. It adds GitHub Copilot rules, a QA agent, slash commands (`/add-tests`, `/heal-tests`, `/audit-framework`), a ready framework scaffold, a rule checker and Allure reporting.
**Stack:** 
Playwright, TypeScript, GitHub Copilot (VS Code), GitHub Actions, Allure.
----
## 1. What is in the kit

| Piece | Where it ends up in your project | What it does |
|---|---|---|
| Standing rules | `.github/copilot-instructions.md` | Your standards. Copilot reads them automatically in every chat. |
| Wrapper agent | `.github/agents/playwright-qa.agent.md` | A "QA engineer" agent. Decides new vs existing project, enforces hard stops, hands off to the Playwright planner, generator and healer. |
| Slash commands | `.github/prompts/*.prompt.md` | `/new-framework`, `/audit-framework`, `/add-tests`, `/heal-tests` |
| Scaffold | `playwright.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.env.example`, `.github/workflows/playwright.yml`, `pages/`, `fixtures/`, `utils/`, `test-data/`, `tests/seed.spec.ts` | The fixed boilerplate, copied by the installer |
| Rule checker | `scripts/check-rules.mjs` (runs inside `npm run lint`) | Fails on sleeps, `.skip`, `any`, raw locators in specs, swallowed errors, test names without an ID |
| Allure reporting | reporter in `playwright.config.ts`, npm scripts, CI steps | Test report with tags and story IDs |

The Playwright planner, generator and healer agents are not copied from the kit. The installer
gets them from Playwright itself (`npx playwright init-agents --loop=vscode`), so they stay current.

---

## 2. One-time setup on your computer

1. Install Node.js (LTS), VS Code, and the GitHub Copilot and Copilot Chat extensions. Agent mode
   must be available in Copilot Chat.
2. Put this kit in a permanent folder, for example `~/tools/playwright-qa-kit` (Mac/Linux) or
   `C:\tools\playwright-qa-kit` (Windows).
3. Check the path. This must print the file name, not an error:
   ```bash
   ls ~/tools/playwright-qa-kit/install.mjs
   ```
   `install.mjs` must sit directly inside the `playwright-qa-kit` folder. Unzipping into a folder
   with the same name can create `playwright-qa-kit/playwright-qa-kit/`. If that happens, move
   the inner folder up one level.
4. Keep only one copy of the kit, the latest one. Old copies cause confusion.

In the commands below, replace `~/tools/playwright-qa-kit` with your real path.
Always run the installer from inside your project folder, using `.` for "this folder".

---

## 3. New project (step by step)

1. Create an empty folder and open a terminal in it:
   ```bash
   mkdir my-tests && cd my-tests
   ```
2. Run the installer:
   ```bash
   node ~/tools/playwright-qa-kit/install.mjs .
   ```
   For a new project this copies all the standard files, adds the npm scripts and `.gitignore`
   entries, installs the standard dependencies (pre-approved for new projects), and sets up the
   Playwright agents. Add `--no-install` if you want it to skip the installs.
3. Install the browser:
   ```bash
   npx playwright install chromium
   ```
4. Copy `.env.example` to `.env` and set `BASE_URL` to the app you will test. Never commit `.env`.
5. Open the folder in VS Code.
6. Start the Playwright MCP server. Open `.vscode/mcp.json` and click **Start** above the
   `playwright-test` entry. Without it, the agent cannot drive a browser to explore your app.
7. Edit `tests/seed.spec.ts` if your app needs a login or setup before the first page. By default
   it only opens `/` and checks the response is OK.
8. Check everything works:
   ```bash
   npm run typecheck
   npm run lint
   npx playwright test
   ```
   At this point `npx playwright test` runs only the seed test. It fails if `BASE_URL` is wrong or
   the app is not reachable.

---

## 4. Existing project (step by step)

The installer never overwrites your files. The agent only audits and reports until you approve changes.

1. Commit or stash your current work first, so you can see exactly what changes.
2. From the project root, run:
   ```bash
   node ~/tools/playwright-qa-kit/install.mjs . --install
   ```
   What happens:
   - Missing files are created.
   - Files that already exist and differ get a copy named `<file>.kit-new` next to them. Your file is untouched.
   - Missing npm scripts are added. Your existing scripts are kept.
   - Missing `.gitignore` entries are added.
   - `--install` installs only the standard dependencies that are missing. Leave it off if you want
     to review the list first. The installer then prints the `npm install -D ...` command instead.
3. Merge the `.kit-new` files by hand, then delete them. Compare each one:
   ```bash
   git diff --no-index playwright.config.ts playwright.config.ts.kit-new
   ```
   Do not use `--force` unless you want every differing file overwritten, including ones you customized.
4. Install the browser if needed (`npx playwright install chromium`) and set `.env`.
5. Open VS Code, start the MCP server from `.vscode/mcp.json`, and in Copilot Chat run
   `/audit-framework`. It compares your project with the standards and gives a gap report. It
   changes nothing.
6. Tell Copilot which items from the report to fix.

---

## 5. Daily use in Copilot Chat

### Write tests for a user story: `/add-tests`

It asks for these inputs:

| Input | Required | What it is for |
|---|---|---|
| Feature | yes | Names the test folder and IDs, for example `registration` gives `tests/registration/` and `REG-01` |
| App URL or path | yes | Where the agent starts exploring the live app |
| Story ID | yes | Ticket ID such as `US-123`. Added to every test for traceability |
| User story and acceptance criteria | yes | What the app should do. Every criterion must be covered by at least one test |
| Spec | no | File path, link or pasted text. Leave blank or type `none` |
| Wireframes | no | Image or PDF path, Figma link, or short description. Leave blank or type `none` |

What the agent does:
1. If the story, criteria or URL is missing, it asks once.
2. It builds a coverage list from the criteria (plus spec and wireframes if given).
3. It explores the live app with the Playwright MCP tools and records the real labels, roles, messages and API calls.
4. Where the app disagrees with the story, spec or wireframes, it reports a possible defect. It does not write a test that locks in wrong behavior.
5. It shows a test plan (scenario, test ID, tags, criterion covered). **You approve the plan.**
6. It writes page objects, fixtures and specs, runs them, then repeats with `--repeat-each=3`.
7. It runs `typecheck` and `lint`, fixes issues, and gives a final report: criteria covered, tests passed or flaky, defects found.

### Fix failing tests: `/heal-tests`

Give it a spec file, a test name, or `all`. It reopens the page, takes a fresh snapshot, and works
out whether the cause is a locator, timing, test data or a real product bug. It fixes locators and
waits only. It never weakens an assertion, adds `.skip`, adds a fixed wait, or swallows errors. It
stops after 3 attempts per failure and reports a real product bug instead of hiding it.

### Other commands

- `/audit-framework`: read-only audit of an existing project against the standards.
- `/new-framework`: checks which standard files exist and guides setup.
- Agent dropdown: pick **playwright-qa** to talk to the wrapper agent directly. Its handoff buttons lead to the planner, generator and healer.

### Before every commit

```bash
npm run typecheck
npm run lint
```

---

## 6. Allure report

Every test run writes raw results to `allure-results/`. Turn them into a report:

```bash
npm run report:allure         # generates allure-report/
npm run report:allure:open    # serves it in your browser
```

- Uses Allure 3, which needs no Java.
- Tags (`@smoke`, `@api`) show up as tags. The story ID appears on each test as a step named `story: <ID>`.
- Playwright's own HTML report is still available with `npm run report`.
- In CI, the workflow generates the Allure report and uploads it as the `allure-report` artifact
  (kept 14 days). Download and unzip it, then run `npx allure open <folder>`. Opening `index.html`
  directly may not work in a browser.
- Trends and history across runs are not set up.

---

## 7. CI (GitHub Actions)

1. Commit `.github/` (including `workflows/playwright.yml`). Do not commit `.env`.
2. In GitHub, go to Settings, then Secrets and variables, then Actions.
   - Add a repository **variable** `BASE_URL`.
   - Optionally add **secrets** `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`.
3. Pull requests run only `@smoke` tests. The nightly run (02:00 UTC) and manual runs execute the full suite.
4. Reports upload as artifacts: `playwright-report`, `test-results` and `allure-report`.

---

## 8. Updating a project made with an older kit

Follow section 4 (existing project). The installer adds new scripts, `.gitignore` entries and
dependencies, and leaves `.kit-new` copies of changed files for you to merge. Prompt and agent
files in `.github/` are safe to replace if you have not edited them. Do not use `--force`.

---

## 9. Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot find module .../install.mjs` | Wrong path. Run the `ls` check from section 2. |
| Slash commands do not appear | Update VS Code and Copilot, reload the window, and check that prompt files are enabled in settings. These formats change between VS Code releases. |
| Agent cannot open a browser | Start the MCP server from `.vscode/mcp.json`. |
| `lint` reports a rule error | Fix the code. The error shows the file and line. Do not edit the checker or ESLint config to pass. |
| `playwright test` fails on the seed test | `BASE_URL` is not set or not reachable. |
| TypeScript error about `moduleResolution=node10` | Use the kit's `tsconfig.json` (it uses `"module": "nodenext"`). |
| Wireframes or Figma link not read | Attach the image directly in the chat or describe the key screens in text. |

---

## 10. Notes and limits

- Tested: installer (new and existing mode), TypeScript, ESLint, the rule checker, and Allure report generation with an API test. Not tested: Copilot itself and real browser UI runs. Run `npx playwright test` once on your machine to confirm.
- The wrapper agent leaves its `tools` list unset so it can use whatever MCP tools you enabled.
- `init-agents` files are regenerated when Playwright upgrades. Keep your rules in `copilot-instructions.md`, not inside those generated files.
- `BASE_URL` falls back to `http://localhost:3000` if unset. Set the real value in `.env` and in the CI variable.
- Any dependency beyond the standard set still needs your approval.

## 11. Demo
Tests generated with `/add-tests` for the Toolshop practice app.
Example project: <link to your test project repo>

![Allure overview](docs/images/allure-overview.png)
![Test steps with story ID](docs/images/allure-test.png)

