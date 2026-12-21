# QA Automation Project

Turns Jira stories into test cases and Playwright tests, written as BDD (Gherkin feature files).
This is the `playwright_bdd` branch. The `main` branch has the same workflow with plain Playwright specs.

## Settings
- **Jira site**: `vishalsharmaaiqa.atlassian.net`
- **Jira project**: `AI-World`, project key `SCRUM`. Stories get IDs like `SCRUM-2`.
- **Jira board**: Scrum board. It shows only the active sprint, so new stories are added to it.
- **Browser for tests**: `QA - Chromium`
- **App URL**: in `tests/testdata/env.json`

## Words we use
- **Story**: one Jira story. First written in `Story-Details.txt`.
- **Story ID**: the Jira ID of a story. e.g. `SCRUM-2`
- **AC**: one acceptance criterion, one check listed in the story. Numbered AC1, AC2, ...
- **Rule**: a fact the tests need. e.g. "Password is 8 to 20 characters."
- **Question**: something the story does not say clearly.
- **Test case**: one row in `testcases.csv`.
- **Feature file**: the story's test cases as BDD scenarios (Given / When / Then). One per story.
- **Scenario**: one test case in the feature file. Named with its ID. e.g. `TC-01 ...`
- **Step code**: the code behind each Given / When / Then line. It calls the page classes.

## Folders
- `work/<STORY-ID>/`: all files for one story. e.g. `work/SCRUM-2/`
- `features/`: feature files, one per story. e.g. `features/SCRUM-7_Register.feature`
- `tests/steps/`: step code, one file per story, plus `fixtures.ts` (shared setup).
- `.features-gen/`: Playwright tests made by `npx bddgen` from the feature files. Never edit. Not in git.
- `pages/`: page classes.
- `scripts/`: small helper scripts.

## The 5 steps
Each step reads the files the step before it wrote.

1. **Create story**
   - Run: `/create-story`
   - Makes: Jira story + `story.json`
2. **Analyze story**
   - Run: `/analyze-story <STORY-ID>`
   - Who: `story-analyst` agent
   - Makes: `analysis.json`
   - Waits: for the user to answer questions
3. **Create test cases**
   - Run: `/create-testcases <STORY-ID>`
   - Who: `test-designer` writes, `test-reviewer` checks
   - Makes: `testcases.csv` + `features/<STORY-ID>_<Feature>.feature` + `review.md`
4. **Automate**
   - Run: `/automate-tests <STORY-ID>`
   - Who: `automation-engineer` agent
   - Makes: `tests/steps/<STORY-ID>_<Feature>.steps.ts` + page classes
   - Waits: for the story to be in `Ready For Test` in Jira
5. **Run and report**
   - Run: `/run-tests <STORY-ID>`
   - Makes: `report.md` + fills `Actual` in `testcases.csv`

Steps 2 to 5 in one go: `/story-pipeline <STORY-ID>`. It does not create stories: run `/create-story` first.

## Which story?
Every step works on one story.
- Story ID given: use it. e.g. `/analyze-story SCRUM-2`
- Title given: find the ID with `node scripts/read-local-stories-and-beautify.mjs --title "<title>"`
- Nothing given: list the stories with their IDs and ask the user.

## Many stories at once
Every step also works on several stories, or all of them.
- **Several**: `/analyze-story SCRUM-6 SCRUM-7`
- **All**: `/analyze-story all`. "All" means every story in `work/` that is ready for that step:
  - `/analyze-story all`: stories with `story.json`
  - `/create-testcases all`: stories with `analysis.json`
  - `/automate-tests all`: stories with `review.md` = `Status: APPROVED` and Jira status `Ready For Test`
  - `/run-tests all`: stories with `tests/steps/<STORY-ID>_<Feature>.steps.ts`
  - `/story-pipeline all`: every story with `story.json`, each one goes as far as it can

How to run them:
- Run the agent once per story. Run several stories at the same time when you can.
- One story fails or is not ready? Skip it, keep going with the others.
- Questions from step 2: collect them from all stories, then ask the user all at once.
- End with one table: story ID, result, next step.
  e.g. `| SCRUM-6 | 6 test cases, APPROVED | /automate-tests SCRUM-6 |`
  e.g. `| SCRUM-7 | skipped: still in "To Do" in Jira | move to Ready For Test |`

## Always
- Do not skip steps.
- Do not automate until both are true:
  - the story's status in Jira is `Ready For Test`
  - line 1 of `work/<STORY-ID>/review.md` is `Status: APPROVED` (written by `test-reviewer`)
- Write only what the story says. Every test case links to an AC.
- Not clear? Stop and ask the user. Ask only about business rules (what is tested), never how to do it in the app.
  In GitHub Actions (env var `CI` = `true`) nobody can answer: do not ask. Keep the question, put its AC on hold, go on.
- Ask before creating or changing anything in Jira.
  Two exceptions:
  - `automation-engineer` adds a "UI page seems not to be updated" comment by itself when a step is not found in the app.
  - In GitHub Actions, the workflow attaches 3 files to the story: `testcases.csv`, the `.feature` file and `report.md`. No comment.
- A check runs each time a file in `work/` or `tests/` is saved. Fix every error it shows.

## Writing test code
- **Page classes**: one file per page, shared by the stories that use it. Never copy a page file.
  - Name: the story IDs that use it, then the page. e.g. `pages/SCRUM-7_SCRUM-8_RegisterPage.ts`
  - Class name: same without the `-`. e.g. `SCRUM7_SCRUM8_RegisterPage`
  - Add each to `pages/POManager.ts`. e.g. `getSCRUM7_SCRUM8_RegisterPage()`
  - New story on a page that has a file? Reuse its code, add only what is missing, add the story ID
    to the name, and update the step files that use it. Older stories' tests must still pass.
  - Max 3 story IDs in a page file name. Already 3? Create a new page file for the 4th story.
    Its class extends the full one, so old code is reused. e.g. `class SCRUM10_RegisterPage extends SCRUM7_SCRUM8_SCRUM9_RegisterPage`
- **Finding elements**: `getByRole`, `getByLabel`, `getByPlaceholder`, `getByTestId`. No XPath or long CSS.
- **Waiting**: never `waitForTimeout`. Use `await expect(...)`. It waits on its own.
- **Time limits**: set in `playwright.config.ts` (action 15 s, check 10 s, page load 30 s, test 60 s, whole run 15 min).
  Do not raise them to make a test pass. A test that hits a limit is a failure to report.
- **Fail fast**: after an action, wait for success OR error, whichever shows first. e.g. `expect(success.or(error)).toBeVisible()`
- **Slow test**: only that scenario gets the `@slow` tag (3× time). Never raise the config limits for everyone.
- **No blind re-runs**: run once, read the error, pick the reason. Re-run only after a test code fix, and only that test.
- **Feature file**: `features/<STORY-ID>_<Feature>.feature`. e.g. `features/SCRUM-7_Register.feature`
  - Line 1: the story tag. e.g. `@SCRUM-7`
  - `Feature: SCRUM-7: <story title>`
  - One scenario per test case: `Scenario: TC-01 <Summary>`, tagged `@TC-01 @AC1 @High @Positive`
  - Plain words, no code. The same step uses the same words in every feature file.
- **Step file**: `tests/steps/<STORY-ID>_<Feature>.steps.ts`. Import `Given`, `When`, `Then` from `./fixtures`.
  - Each step text has code in one place only. Already written (`npx bddgen export`)? Reuse it.
  - Steps are short. The work is done in the page classes.
- **Skip a scenario**: `@skip` tag plus a `# Skipped: <reason>` line above it. Never change the scenario's words.
- **Test data**: in `tests/testdata/`. Passwords and tokens come from env vars, never from code.
- **Checks**: each test checks the Expected of its test case. Never weaken a check to make a test pass.
- **Structure and quality**: follow the current structure, add no new patterns or libraries. Full list in the
  `automation-engineer` agent: "Follow the current structure" and "Quality bar".

## Commands
- Run one story's tests: `npx bddgen && npx playwright test --grep "@<STORY-ID>" --project="QA - Chromium"`
- Steps with no code yet, for one story: `BDD_MISSING_STEPS=fail-on-gen npx bddgen --tags "@<STORY-ID>"`
- List the steps that have code: `npx bddgen export`
- Make the report: `node scripts/report-summary.mjs <STORY-ID>`
- List stories: `node scripts/read-local-stories-and-beautify.mjs`
