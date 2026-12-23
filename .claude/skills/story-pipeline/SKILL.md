---
name: story-pipeline
description: Steps 2 to 5 for one, several or all stories already in Jira, from analysis to a test report. Does not create stories. Use when the user asks to do everything for stories.
---
# Steps 2 to 5 for one story

Runs Steps 2 to 5 in order, for one story that is already in Jira.
It does not create stories in Jira. That is `/create-story`, run on its own.

## Before you start
`work/<STORY-ID>/story.json` must exist (made by `/create-story`).
Missing? Look for the story in Jira.
- Not in Jira: stop. Tell the user: "SCRUM-11 is not in Jira yet. Run `/create-story` first."
- In Jira (e.g. made there by hand): read it and write `story.json` from it. Nothing is changed in Jira.

## Skip steps already done
Start at the first step that is not done yet. e.g. test cases already approved → start at Step 4.
- Step 2 done: `analysis.json` exists.
- Step 3 done: line 1 of `review.md` is `Status: APPROVED`, and the feature file exists.
- Step 4 done: `tests/steps/<STORY-ID>_<Feature>.steps.ts` exists.
Step 5 always runs.

## Running in GitHub Actions (no user)
Env var `CI` is `true`: nobody can answer. Never ask. Each step's "Running in GitHub Actions" rules apply.
Started because the story moved to `Ready For Test`, but still check the Jira status in Step 4, as always.
The workflow reads the status from Jira before Claude starts and writes it to `.ci/run.json` (field `jiraStatus`).
Read that file for the check. Do not read Jira again for it. Tell each agent you start to read it too.

## Steps
Every step is done by its agent, on your machine and in GitHub Actions alike.
Start the agent named below. Do not do its work yourself.
1. **Analyze story** (`story-analyst` agent): follow `.claude/skills/analyze-story/SKILL.md`.
   Wait until the user has answered the questions.
2. **Create test cases** (`test-designer` writes, then `test-reviewer` checks): follow `.claude/skills/create-testcases/SKILL.md`.
   Go on only if `review.md` says `Status: APPROVED`.
3. **Automate** (`automation-engineer` agent): follow `.claude/skills/automate-tests/SKILL.md`.
   Goes on only if the story is in `Ready For Test` in Jira. Not yet? Stop here and tell the user.
4. **Run and report**: follow `.claude/skills/run-tests/SKILL.md`.
   `automation-engineer` is started only if the test code needs a fix.

## If a step fails
Stop. Tell the user which step failed and why.

## When done
Show: story ID, number of test cases, passed, failed, app bugs found.
