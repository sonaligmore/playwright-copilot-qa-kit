---
description: Write tests for a sprint story - feature, URL, spec and user story in, verified tests out
agent: agent
---

Write tests for this story, as QA working alongside development.

- Feature: ${input:feature:Feature name, for example registration}
- App URL or path: ${input:url:For example https://qa.example.com/register or /register}
- Story ID: ${input:storyId:Ticket ID, for example US-123}
- User story and acceptance criteria: ${input:story:Paste the user story and its acceptance criteria}
- Spec (optional): ${input:spec:Spec file path in this repo, a link, or pasted requirement text. Leave blank or type none if there is no spec}
- Wireframes (optional): ${input:wireframes:Image or PDF path in this repo, a Figma or other link, or a short description. Leave blank or type none if there are none}

Follow `.github/copilot-instructions.md`. Steps:

1. Read the inputs. If the user story, acceptance criteria or URL is missing or empty, ask me for
   it once before doing anything else. The spec and wireframes are optional: treat a blank
   value or "none" as not provided, and do not ask for them. If a spec or wireframe path or
   link is given, read it. If you cannot open a link or file type, say so and continue without it.
2. Build a coverage list: every acceptance criterion, plus rules from the spec that the story
   does not mention. Note conflicts between the story and the spec and ask me to resolve them.
3. Explore the flow on the live app with the Playwright MCP tools. Record the real roles,
   labels, messages, URLs and API calls. Do not guess any of them.
4. If wireframes were given, list the screens, fields, labels, buttons and states they show
   (including empty, error and success states) and add them to the coverage list. Wireframes
   show intent, not final wording, so take locators and exact text from the live app only.
   Compare the app with the coverage list. Where the app disagrees with the story, spec or wireframes,
   report a possible defect or design deviation. Do not write a test that locks in the wrong behavior.
5. Write a short test plan: one row per scenario (positive, negative, boundary) with test ID,
   tags, and the acceptance criterion it covers. Show it to me and wait for approval.
6. Create or extend the page objects in `pages/` and register them in `fixtures/`.
   Write specs in `tests/<feature>/` with no raw locators. Use API calls for setup where possible.
   Add the story ID to every test as an annotation, for example
   `{ annotation: { type: 'story', description: '<Story ID>' } }`.
7. Run `npx playwright test tests/<feature>`, then repeat with `--repeat-each=3`.
8. Run `npm run typecheck` and `npm run lint`, and fix every issue.
9. Report: criteria covered and by which test, criteria not covered and why, tests passed or
   flaky, and every defect found (steps, expected, actual).
