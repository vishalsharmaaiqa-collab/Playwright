---
name: analyze-story
description: Step 2. Read one, several or all stories and write down what to test in work/<STORY-ID>/analysis.json. Use when the user asks to read, analyze or break down stories.
---
# Step 2: Analyze story

Read the story and write down what to test.

## Before and after
- **Before**: Step 1 `/create-story` made the story.
- **After**: Step 3 `/create-testcases` writes test cases from `analysis.json`.

## Steps
1. Ask the `story-analyst` agent to analyze the story ID.
2. Show the user the summary, the ACs and the questions.
3. Ask the user each question. For each answer:
   - Add it to `rules`. e.g. Q "Is email case sensitive?" A "No" → rule "Email is not case sensitive."
   - Remove the question.
4. User can't answer? Keep the question. Tell the user that AC will not be tested yet.

## Write
`work/<STORY-ID>/analysis.json`

## When done
Next step: `/create-testcases <STORY-ID>`.
