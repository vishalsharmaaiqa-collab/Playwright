---
name: create-story
description: Step 1. Create Jira stories from Story-Details.txt. Use when the user asks to create or push a story to Jira.
---
# Step 1: Create story

Create stories in Jira from `Story-Details.txt`.

## Before and after
- **Before**: someone writes the story in `Story-Details.txt`.
- **After**: Step 2 `/analyze-story` reads the story.

## Steps
1. List the stories: `node scripts/read-local-stories-and-beautify.mjs`
   Stories already in Jira show their `storyId`. Skip them.
2. User did not say which story? Show the list and ask.
3. Show what will be created. Wait for a yes.
4. Create each story in Jira:
   - **Project**: the project key in CLAUDE.md. e.g. `SCRUM`
   - **Type**: Story
   - **Summary**: the story title. e.g. "User login"
   - **Description**: "As a / I want / So that", then the ACs, dependencies and notes as lists
   - **Label**: the Area. e.g. "Login"
5. Put each story on the board (the active sprint). Without this, it stays in the Backlog.
   - Find the active sprint: search `project = SCRUM AND sprint in openSprints()` and read the
     `Sprint` field (`customfield_10020`) of any result. e.g. id `2`, name "SCRUM Sprint 0".
   - Set the story's `Sprint` field to that id. Easiest when creating it: `"customfield_10020": <id>`.
   - No active sprint? Leave it in the Backlog and tell the user.
6. Save `work/<STORY-ID>/story.json`: the story from step 1 plus its `storyId`.

## Jira not connected?
Ask the user: stop, or go on with local IDs (`LOCAL-1`, `LOCAL-2`, ...).

## When done
Tell the user the new story IDs and the sprint they are in. Next step: `/analyze-story <STORY-ID>`.
