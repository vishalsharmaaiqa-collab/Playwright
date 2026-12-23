# GitHub Actions setup: story moves to "Ready For Test" → pipeline runs

For reading only. Not read by the agents.

## How it works

```
Jira: story moved to "Ready For Test"
   │  Jira Automation rule sends a web request to GitHub (with the story ID)
   ▼
GitHub Actions: .github/workflows/story-pipeline.yml
   │  runs on YOUR Windows laptop (self-hosted runner), which must be on and running
   │  checks out the playwright_bdd branch
   │  runs Claude Code: /story-pipeline <STORY-ID>   (Steps 2 to 5, no questions asked)
   ▼
Results
   - Test report: the run's "Artifacts"
   - New files (analysis, test cases, feature, steps, pages, report): a pull request
     from branch auto/<STORY-ID>-<run> into playwright_bdd. You review before merging.
```

Never put a token or password in any file in this repo. They go only into GitHub secrets
or the Jira Automation rule.

---

## 1. Workflow file on the default branch

GitHub starts a workflow from outside (Jira) only if the file is on the **default branch**.
- [x] `playwright_bdd` is the default branch: GitHub → Settings → General → Default branch.

## 1b. Runner on your laptop (self-hosted)

The workflow runs on your Windows laptop, not on GitHub's machines.
- [ ] GitHub → repo → Settings → Actions → Runners → **New self-hosted runner** → **Windows** (x64).
- [ ] Run the commands GitHub shows, in PowerShell, in a short folder such as `C:\actions-runner`
  (not inside `E:\Playwright`). Accept the default name and labels (`self-hosted`, `Windows`, `X64`).
- [ ] Start it: `C:\actions-runner\run.cmd`. Keep that window open. It shows "Listening for Jobs".
  - Start it as **your own Windows user** (not as a service with another account). It needs your
    Git Bash, Node.js and npm.
- [ ] Laptop off or runner stopped? A run waits in GitHub (up to 24 hours) until the runner is back.
- Private repo only. Never use a self-hosted runner on a public repo.

## 2. Atlassian: allow API token login for the MCP server

In CI there is no browser, so the Atlassian MCP logs in with an API token.
- [ ] An org admin turns it on: Atlassian Administration → Rovo → Rovo MCP server → Authentication → API token.
- [ ] Make an API token: https://id.atlassian.com/manage-profile/security/api-tokens
  Use an account that can read SCRUM stories and add comments.
- [ ] Make a second token **with scopes** for the connector. Easiest: open
  `https://id.atlassian.com/manage-profile/security/api-tokens?autofillToken&expiryDays=max&appId=mcp-v2&selectedScopes=all`,
  click **Back** to pick scopes, and keep only the Jira **agent-interface** scopes:
  `read:jira:agent-interface`, `write:jira:agent-interface`, `search:jira:agent-interface`.
  Plain Jira scopes such as `read:jira-work` do not work for the connector. A token without the
  agent-interface scopes logs in, but every Jira tool call fails with "missing the scope claim" (401).

## 3. GitHub secrets

GitHub → repo → Settings → Secrets and variables → Actions → New repository secret:

| Name | Where | Value |
|---|---|---|
| `CLAUDE_CODE_OAUTH_TOKEN` | **Secret** | Claude Pro/Max login for CI. Make it on your PC: `claude setup-token` |
| `ANTHROPIC_API_KEY` | **Secret** (only instead of the one above) | Claude API key from platform.claude.com. Needs bought API credits. |
| `ATLASSIAN_API_TOKEN` | **Secret** (never a variable: variables are not hidden) | the API token from step 2 (direct Jira calls: status check, attachments) |
| `ATLASSIAN_MCP_TOKEN` | **Secret** | the token **with scopes** from step 2 (Claude's Jira connector) |
| `ATLASSIAN_EMAIL` | Secret or variable | email of the Atlassian account from step 2 |
| `JIRA_BASE_URL` | Secret or variable | e.g. `https://vishalsharmaaiqa.atlassian.net` |

- [ ] GitHub → Settings → Actions → General → Workflow permissions:
  "Read and write permissions" and "Allow GitHub Actions to create and approve pull requests".

## 4. GitHub token for Jira

Jira needs a token to start the workflow.
- [ ] GitHub → your profile → Settings → Developer settings → Fine-grained tokens → Generate new token.
  - Repository access: only this repo.
  - Permissions: **Contents: Read and write** (needed to start a workflow). Nothing else.
  - Set an expiry date, and renew it before it ends.

## 5. Jira Automation rule

Jira → project SCRUM → Project settings → Automation → Create rule:
- [ ] **Trigger**: Work item transitioned. To status: `Ready For Test`.
- [ ] **Condition**: Work item fields condition: Work type equals `Story`.
- [ ] **Action**: Send web request
  - URL: `https://api.github.com/repos/<owner>/<repo>/dispatches`
  - Method: `POST`
  - Headers (mark Authorization as hidden):
    - `Accept`: `application/vnd.github+json`
    - `Authorization`: `Bearer <token from step 4>`
  - Web request body: Custom data
    ```json
    { "event_type": "story-ready-for-test", "client_payload": { "storyId": "{{issue.key}}" } }
    ```
- [ ] Turn the rule on.

## 5b. Or: GitHub watches Jira (no Jira rule, no step 4 token)

Instead of steps 4 and 5. The workflow `.github/workflows/jira-watch.yml` checks Jira every 5 minutes
and starts the Story pipeline for each story newly moved to `Ready For Test`.
- Uses no Claude usage for the checks. Changes nothing in Jira. Uses the Atlassian secrets from step 3.
- Starts up to 5 minutes (sometimes more) after the move, and only while the laptop runner is on.
- Each move starts one run. A failed run is not started again: start it by hand.

Turn it on:
- [ ] First, try it: Actions → Jira watcher → Run workflow. The log lists what it **would** start. Nothing is started.
- [ ] Looks right? Settings → Secrets and variables → Actions → **Variables** → New: `JIRA_WATCH_START` = `true`.
- [ ] To stop it: delete that variable, or Actions → Jira watcher → ⋯ → Disable workflow.
- [ ] Use one way only: watcher or Jira rule. Not both.

## 6. Test it

- [ ] By hand first: GitHub → Actions → Story pipeline → Run workflow → story ID e.g. `SCRUM-6`.
- [ ] Then move a story to "Ready For Test" in Jira and check a run starts in GitHub → Actions.

## What happens in CI (no person to ask)

- Questions about business rules are not asked. They stay in `analysis.json`, their ACs are put on hold,
  and the run goes on with what is clear. They are listed in the run summary.
- Automation still checks that the story is in `Ready For Test`.
- App bugs are listed in the summary. No Jira bugs are created.
- The only Jira change is the "UI page seems not to be updated" comment, as on your PC.
- A story with test cases already approved starts at Step 4 (steps already done are skipped).
- Time limits are the same as on your PC. The whole run stops after 60 minutes.
