# Workflow and validation checklist

For reading only. Not a skill, and not read by the agents.
The rules the agents follow are in `CLAUDE.md`, `.claude/skills/` and `.claude/agents/`.
Change a rule there first, then update this file.

This is the **BDD** version (`playwright_bdd` branch). Test cases are also written as Gherkin
scenarios in a feature file, and step code runs them. The `main` branch has plain Playwright specs.

## The flow at a glance

```
Story-Details.txt
   │  /create-story          (you say yes before anything is made in Jira)
   ▼
Jira story + story.json
   │  /analyze-story         (you answer the questions)
   ▼
analysis.json
   │  /create-testcases      (reviewer must say APPROVED)
   ▼
testcases.csv + feature file + review.md
   │  /automate-tests        (story must be "Ready For Test" in Jira)
   ▼
step code + page classes
   │  /run-tests
   ▼
report.md + Actual column filled
```

`/story-pipeline` runs steps 2 to 5. It never creates stories in Jira.

---

## Step 1: Create story (`/create-story`)

**Can start when**
- [ ] The story is written in `Story-Details.txt`.
- [ ] The story is not already in Jira (a story with a `storyId` is skipped).

**Checks while it runs**
- [ ] You were shown what will be created, and said yes.
- [ ] The story is created as type Story, with Summary, Description (As a / I want / So that + ACs) and a Label (Area).
- [ ] The story is put into the active sprint, so it shows on the board. No active sprint? It stays in the Backlog and you are told.

**Done when**
- [ ] `work/<STORY-ID>/story.json` exists with `storyId`, `title` and ACs. The save check confirms it.

---

## Step 2: Analyze story (`/analyze-story`)

**Can start when**
- [ ] `work/<STORY-ID>/story.json` exists.

**Checks while it runs**
- [ ] The `story-analyst` reads the story from Jira.
- [ ] Anything not clear becomes a question, starting with its AC. e.g. "AC2: What message shows after submit?"
- [ ] You are asked every question. Each answer becomes a rule.
- [ ] No answer? The question stays, and that AC is put on hold (not tested yet).

**Done when**
- [ ] `analysis.json` has `storyId`, `title`, `summary`, ACs (AC1, AC2, ...), rules and questions. The save check confirms it.

---

## Step 3: Create test cases (`/create-testcases`)

**Can start when**
- [ ] `work/<STORY-ID>/analysis.json` exists.

**Checks while it runs**
- [ ] The `test-designer` writes the test cases and the feature file. The `test-reviewer` checks both. The reviewer never changes them.
- [ ] Every test case has: ID (TC-01...), Summary, Type, Priority, Steps, Expected, AC. Actual stays empty.
- [ ] Type is Positive, Negative or Edge.
- [ ] Priority follows the guide: High = main purpose, blocks the user, money, data or security. Medium = errors and input checks. Low = rare cases and looks. Not sure → the higher one.
- [ ] Every AC has at least one test case, unless the AC is on hold (it has an open question).
- [ ] No test case points to an AC that does not exist. No duplicate IDs.
- [ ] Only what the story says. Nothing made up.
- [ ] Feature file `features/<STORY-ID>_<Feature>.feature` matches the CSV:
  - Line 1 is the story tag. e.g. `@SCRUM-7`. `Feature:` name starts with the story ID.
  - One scenario per test case, named `TC-01 <Summary>`, tagged `@TC-01 @AC1 @High @Positive`.
  - Given = Preconditions, When = Steps, Then = Expected. Shared Preconditions go in `Background:`.
  - Plain words, no code. The same step uses the same words as in other feature files.
  - Valid Gherkin. The save check runs `bddgen` to confirm it.
- [ ] Reviewer says CHANGES_NEEDED? The designer fixes it and the reviewer checks again. Max 2 rounds, then it stops and shows you the problems.

**Done when**
- [ ] Line 1 of `review.md` is `Status: APPROVED`. No approval from you is needed.

---

## Step 4: Automate (`/automate-tests`)

**Can start only when BOTH are true** (checked 3 times: by the pipeline, the skill and the agent)
- [ ] The story is in **Ready For Test** in Jira.
- [ ] Line 1 of `review.md` is `Status: APPROVED`, and the feature file exists.

Either one not true? It stops and tells you why. e.g. "SCRUM-8 is in 'To Do'. Move it to 'Ready For Test' first."

**Checks while it runs**
- [ ] The agent opens the app and finds the real buttons and fields. No guessing.
- [ ] The scenario words are not changed. The agent may only add `@skip` / `@slow` tags and a `# reason` line.
- [ ] A scenario step is not found in the app? The scenario gets `@skip` and a `# Skipped: <reason>` line, and one Jira comment is added by itself: "UI page seems not to be updated. Unable to find these steps in the UI: …". This is the only Jira change made without asking you.

**File and code rules**
- [ ] Step file: one per story, `tests/steps/<STORY-ID>_<Feature>.steps.ts`. e.g. `SCRUM-7_Register.steps.ts`
- [ ] `Given` / `When` / `Then` are imported from `./fixtures`.
- [ ] Each step text has code in one place only. A step already written for another story is reused, not written again.
- [ ] Steps are short. The work is in the page classes.
- [ ] Each Then step checks the Expected of its test case. Checks are never weakened to make a test pass.
- [ ] Page file: one per page, shared by stories. Never copied.
  - Name = the story IDs that use it + the page. e.g. `pages/SCRUM-7_SCRUM-8_RegisterPage.ts`
  - New story on the same page: reuse the code, add only what is missing, add the story ID to the name, and update the older step files.
  - Max 3 story IDs in a name. A 4th story gets a new page file that extends the full one.
  - Every page class is added to `pages/POManager.ts`.
- [ ] Elements found with `getByRole`, `getByLabel`, `getByPlaceholder` or `getByTestId`. No XPath or long CSS.
- [ ] Never `waitForTimeout`. Use `await expect(...)`.
- [ ] Fail fast: after an action, wait for success OR error, whichever shows first.
- [ ] Passwords and tokens come from env vars, never from code. Test data is in `tests/testdata/`.

**Done when**
- [ ] Every Given / When / Then of the story has step code, and all tests load. The save check runs `bddgen` and `--list` to confirm it.

---

## Step 5: Run and report (`/run-tests`)

**Can start when**
- [ ] The story's step file exists in `tests/steps/`.
- [ ] Tests run with `npx bddgen && npx playwright test ...`. `bddgen` first turns the feature files into tests.

**Checks while it runs**
- [ ] Tests run once.
- [ ] Each failure is read once and given a reason:
  - **Test code problem** (wrong element, typo, wrong data) → fix the code, run only that test. Max 3 fixes.
  - **App bug** (the app does not do what Expected says) → mark it failed. Do not run again.
  - **Setup problem** (site down, no network, missing login data) → report it. Do not run again.
  - Not sure → treat it as an app bug.
- [ ] Never re-run a test without a code change.

**Done when**
- [ ] `report.md` has the totals, each test's result and "Why tests failed".
- [ ] The `Actual` column in `testcases.csv` is filled: Passed = same as Expected, Failed = what really happened, Skipped = "Not run: <reason>" (from the `# Skipped:` line).
- [ ] App bugs? You are offered Jira bugs. They are created only if you say yes.

---

## Time limits (all steps that run tests)

Set in `playwright.config.ts`. Never raised to make a test pass.

| What | Limit |
|---|---|
| One action (click, fill) | 15 s |
| One check (`expect`) | 10 s |
| Page load | 30 s |
| One test | 60 s |
| Whole run | 15 min |

- [ ] A test that hits a limit is a failure to report, not a reason to re-run.
- [ ] A slow scenario gets the `@slow` tag (3× time) for that scenario only.
- [ ] Retries are 0. The run stops after 5 failures.

---

## Jira rules

- [ ] Ask before creating or changing anything in Jira.
- [ ] One exception: the "UI page seems not to be updated" comment from Step 4.
- [ ] No Atlassian keys or passwords in any file. Login is through `/mcp`.

## Many stories at once

- [ ] `all` = every story ready for that step. e.g. `/automate-tests all` = APPROVED and Ready For Test.
- [ ] One story fails or is not ready? It is skipped, the others go on.
- [ ] Questions from Step 2 are collected from all stories and asked at once.
- [ ] Ends with one table: story ID, result, next step.

## Save check (runs on every save in `work/` and `tests/`)

`scripts/validate-artifact.mjs` checks:

| File | Checks |
|---|---|
| `story.json` | has `storyId`, `title`, ACs |
| `analysis.json` | has `storyId`, `title`, `summary`; ACs named AC1, AC2, ... |
| `testcases.csv` | right columns, IDs TC-01..., no duplicates, Type and Priority valid, every AC covered (unless on hold) |
| `review.md` | line 1 is `Status: APPROVED` or `Status: CHANGES_NEEDED` |
| `features/*.feature` | story tag on line 1, `Feature:` starts with the story ID, one scenario per test case (`TC-01 ...`), no extra or missing TC IDs, valid Gherkin |
| `tests/steps/*.steps.ts` | no `waitForTimeout`, every step of the story has code, no step written twice, loads without errors |

Any error is shown to the agent, which must fix it.
