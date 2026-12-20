---
name: automate-tests
description: Step 4. Turn approved test cases for one, several or all stories into Playwright tests. Use when the user asks to automate stories' test cases.
---
# Step 4: Automate tests

Turn the approved test cases into Playwright code.

## Before and after
- **Before**: Step 3 `/create-testcases` made `testcases.csv`, and `test-reviewer` approved it.
  The story is in `Ready For Test` in Jira (the developer has finished it).
- **After**: Step 5 `/run-tests` runs the code and makes the report.

## Steps
1. Check the story's status in Jira is `Ready For Test`.
   Not? Stop. Tell the user the current status. e.g. "SCRUM-6 is in 'To Do'. Move it to 'Ready For Test' first."
   In GitHub Actions (env var `CI` = `true`): the status is in env var `JIRA_STATUS`. Use it, do not read Jira.
2. Check line 1 of `review.md` is `Status: APPROVED`, and `features/<STORY-ID>_<Feature>.feature` exists.
   If not, stop and tell the user to finish Step 3.
3. Ask the `automation-engineer` agent to automate the story ID.
4. Show the user the results and the files created or changed.

## Write
- step code: `tests/steps/<STORY-ID>_<Feature>.steps.ts`. e.g. `tests/steps/SCRUM-7_Register.steps.ts`
  For the scenarios in `features/<STORY-ID>_<Feature>.feature` (written in Step 3). Steps that already have code are reused.
- page classes in `pages/`. One file per page, shared by stories. e.g. `pages/SCRUM-7_SCRUM-8_RegisterPage.ts`
  Page file already there? Reused, with the new story ID added to its name.
  Max 3 story IDs per page file name. A 4th story gets a new page file that extends the full one.

## When done
Next step: `/run-tests <STORY-ID>`.
