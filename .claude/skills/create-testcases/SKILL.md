---
name: create-testcases
description: Step 3. Write test cases for one, several or all stories, then have them reviewed. Makes work/<STORY-ID>/testcases.csv and review.md. Use when the user asks for test cases.
---
# Step 3: Create test cases

Write test cases for the story, then have them reviewed.

## Before and after
- **Before**: Step 2 `/analyze-story` made `analysis.json`. Not there? Stop and tell the user to run it.
- **After**: Step 4 `/automate-tests` turns the test cases into Playwright code.

## Who does what
- `test-designer` agent writes the test cases, and the same test cases as BDD scenarios in a feature file.
- `test-reviewer` agent checks both. It does not change them.

## Steps
1. Ask `test-designer` to write test cases for the story ID.
2. Ask `test-reviewer` to check them.
3. Look at the first line of `review.md`:
   - `Status: APPROVED` → go to step 4.
   - `Status: CHANGES_NEEDED` → do steps 1 and 2 again. Max 2 times.
     Still not approved after 2 times? Stop. Show the user the problems left.
4. Show the user:
   - the status
   - how many test cases per Type and per Priority
   - which test cases cover each AC

## Running in GitHub Actions (no user)
Env var `CI` is `true`? Do not ask anything. Still not approved after 2 times? Stop this story, list the problems
in the run summary, and go on with the other stories.

## Write
- `work/<STORY-ID>/testcases.csv`
- `features/<STORY-ID>_<Feature>.feature`. e.g. `features/SCRUM-7_Register.feature`
- `work/<STORY-ID>/review.md`

## When done
`Status: APPROVED`? Next step: `/automate-tests <STORY-ID>`.
