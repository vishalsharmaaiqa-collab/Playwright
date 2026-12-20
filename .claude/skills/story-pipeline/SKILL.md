---
name: story-pipeline
description: Steps 2 to 5 for one, several or all stories already in Jira, from analysis to a test report. Does not create stories. Use when the user asks to do everything for stories.
---
# Steps 2 to 5 for one story

Runs Steps 2 to 5 in order, for one story that is already in Jira.
It does not create stories in Jira. That is `/create-story`, run on its own.

## Before you start
`work/<STORY-ID>/story.json` must exist (made by `/create-story`).
Missing? Stop. Tell the user: "SCRUM-11 is not in Jira yet. Run `/create-story` first."

## Steps
1. **Analyze story**: follow `.claude/skills/analyze-story/SKILL.md`.
   Wait until the user has answered the questions.
2. **Create test cases**: follow `.claude/skills/create-testcases/SKILL.md`.
   Go on only if `review.md` says `Status: APPROVED`.
3. **Automate**: follow `.claude/skills/automate-tests/SKILL.md`.
   Goes on only if the story is in `Ready For Test` in Jira. Not yet? Stop here and tell the user.
4. **Run and report**: follow `.claude/skills/run-tests/SKILL.md`.

## If a step fails
Stop. Tell the user which step failed and why.

## When done
Show: story ID, number of test cases, passed, failed, app bugs found.
