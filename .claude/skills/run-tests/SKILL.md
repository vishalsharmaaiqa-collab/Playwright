---
name: run-tests
description: Step 5. Run the Playwright tests for one, several or all stories, find why tests failed and write work/<STORY-ID>/report.md. Use when the user asks to run or report on stories' tests.
---
# Step 5: Run tests and report

Run the story's tests, find why any failed, and write the report.

## Before and after
- **Before**: Step 4 `/automate-tests` wrote `tests/steps/<STORY-ID>_<Feature>.steps.ts`
  for the scenarios in `features/<STORY-ID>_<Feature>.feature`.
- **After**: done. App bugs can go to Jira.

## Steps
1. Run the tests: `npx bddgen && npx playwright test --grep "@<STORY-ID>" --project="QA - Chromium"`
   `bddgen` first turns the feature files into Playwright tests.
   The user can name another browser project.
2. Make the report: `node scripts/report-summary.mjs <STORY-ID>`
3. For each failed test, read the error and pick a reason:
   - **Test code problem**: wrong element, timing, wrong test data
   - **App bug**: the app does not do what Expected says
   - **Setup problem**: site down, missing login data, network
4. Test code problem? Ask `automation-engineer` to fix it. Then run only the fixed tests, once.
   App bug or setup problem? Do not run again. Never re-run a test without a code fix.
5. In `report.md`, fill "Why tests failed": test, reason, one line of detail.
6. In `testcases.csv`, fill `Actual` for each test case:
   - **Passed**: same as Expected. e.g. "Dashboard page opens"
   - **Failed**: what really happened. e.g. "Error 'Server error' shown, dashboard did not open"
   - **Skipped**: "Not run: <reason>". The reason is the `# Skipped: ...` line above the scenario.

## Write
- `work/<STORY-ID>/report.md`
- `Actual` column in `work/<STORY-ID>/testcases.csv`

## When done
Show the totals and "Why tests failed".
App bugs? Offer to create Jira bugs. Create them only if the user says yes.
In GitHub Actions (env var `CI` = `true`): do not create Jira bugs. List the app bugs in the run summary.
