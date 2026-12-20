// Jira watcher: finds stories that moved to "Ready For Test" and starts the story pipeline for each one.
// Runs in GitHub Actions (.github/workflows/jira-watch.yml) every 5 minutes. Uses no Claude usage.
//
// A story is started when:
//   - it is a Story in project JIRA_PROJECT and its status is now "Ready For Test", and
//   - it moved to "Ready For Test" in the last MAX_AGE_HOURS hours, and
//   - no "Story pipeline <STORY-ID>" run was started since that move (by the watcher, by hand or by Jira).
// So each move starts one run. Moved back and then to "Ready For Test" again? It runs again.
// A run that failed is not started again by the watcher: start it by hand (Actions → Story pipeline → Run workflow).
//
// Env: ATLASSIAN_EMAIL, ATLASSIAN_API_TOKEN, JIRA_BASE_URL (optional), JIRA_PROJECT (default SCRUM),
//      GITHUB_TOKEN, GITHUB_REPOSITORY, FRAMEWORK_BRANCH, START ("true" = start runs, else only list).
// Test the rules with no network: node scripts/jira-watch.mjs --self-test

import { pathToFileURL } from 'node:url';

const STATUS = 'Ready For Test';
const MAX_AGE_HOURS = 24;
const PIPELINE_FILE = 'story-pipeline.yml';

/** Which stories to start. moves: [{ key, movedAt }], runs: [{ title, createdAt }]. Pure: no network. */
export function pickStories(moves, runs, now = new Date(), maxAgeHours = MAX_AGE_HOURS) {
  const oldest = now.getTime() - maxAgeHours * 3600_000;
  const result = [];
  for (const { key, movedAt } of moves) {
    if (!movedAt) { result.push({ key, start: false, why: 'no move to Ready For Test found in its history' }); continue; }
    const moved = new Date(movedAt).getTime();
    if (moved < oldest) { result.push({ key, start: false, why: `moved more than ${maxAgeHours} h ago` }); continue; }
    const ranSince = runs.some((r) => runTitleStory(r.title) === key && new Date(r.createdAt).getTime() >= moved);
    result.push(ranSince
      ? { key, start: false, why: 'already started since it moved' }
      : { key, start: true, why: `moved at ${new Date(moved).toISOString()}` });
  }
  return result;
}

/** "Story pipeline SCRUM-6" → "SCRUM-6". Other titles → null. */
export function runTitleStory(title) {
  const m = /^Story pipeline:?\s+([A-Z][A-Z0-9]*-\d+)\s*$/.exec(title || '');
  return m ? m[1] : null;
}

/** Last time the story moved to the status, from its Jira changelog. */
export function lastMoveTo(histories, status = STATUS) {
  let last = null;
  for (const h of histories) {
    for (const item of h.items || []) {
      if (item.field === 'status' && item.toString === status && (!last || h.created > last)) last = h.created;
    }
  }
  return last;
}

function jiraSite() {
  let site = (process.env.JIRA_BASE_URL || '').replace(/\s/g, '').replace(/^https?:\/\//, '').split('/')[0];
  if (!site) site = 'vishalsharmaaiqa.atlassian.net';
  if (!/^[A-Za-z0-9-]+\.atlassian\.net$/.test(site)) throw new Error('JIRA_BASE_URL is not a Jira Cloud address');
  return site;
}

async function call(url, options, what) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`${what}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  return res.status === 204 ? null : res.json();
}

async function main() {
  const { ATLASSIAN_EMAIL, ATLASSIAN_API_TOKEN, GITHUB_TOKEN, GITHUB_REPOSITORY } = process.env;
  if (!ATLASSIAN_EMAIL || !ATLASSIAN_API_TOKEN) throw new Error('Needed: ATLASSIAN_EMAIL and ATLASSIAN_API_TOKEN');
  if (!GITHUB_TOKEN || !GITHUB_REPOSITORY) throw new Error('Needed: GITHUB_TOKEN and GITHUB_REPOSITORY');
  const project = process.env.JIRA_PROJECT || 'SCRUM';
  const branch = process.env.FRAMEWORK_BRANCH || 'playwright_bdd';
  const start = process.env.START === 'true';

  const site = jiraSite();
  const jira = { headers: { Authorization: 'Basic ' + Buffer.from(`${ATLASSIAN_EMAIL}:${ATLASSIAN_API_TOKEN}`).toString('base64'), Accept: 'application/json' } };
  const gh = { headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } };

  // 1. Stories now in "Ready For Test"
  const jql = `project = ${project} AND issuetype = Story AND status = "${STATUS}" ORDER BY key`;
  const found = await call(`https://${site}/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&fields=summary&maxResults=50`, jira, 'Jira search');
  const keys = (found.issues || []).map((i) => i.key);
  console.log(`Jira: ${keys.length} stories in "${STATUS}": ${keys.join(', ') || 'none'}`);
  if (keys.length === 0) return;

  // 2. When each one moved there
  const moves = [];
  for (const key of keys) {
    const histories = [];
    for (let at = 0; ; ) {
      const page = await call(`https://${site}/rest/api/3/issue/${key}/changelog?startAt=${at}&maxResults=100`, jira, `Jira changelog ${key}`);
      histories.push(...(page.values || []));
      at += (page.values || []).length;
      if (page.isLast !== false || (page.values || []).length === 0) break;
    }
    moves.push({ key, movedAt: lastMoveTo(histories) });
  }

  // 3. Pipeline runs already started (any result, any trigger)
  const since = new Date(Date.now() - (MAX_AGE_HOURS + 1) * 3600_000).toISOString();
  const runsPage = await call(`https://api.github.com/repos/${GITHUB_REPOSITORY}/actions/workflows/${PIPELINE_FILE}/runs?per_page=100&created=%3E%3D${since}`, gh, 'GitHub runs');
  const runs = (runsPage.workflow_runs || []).map((r) => ({ title: r.display_title, createdAt: r.created_at }));

  // 4. Start the new ones
  for (const s of pickStories(moves, runs)) {
    if (!s.start) { console.log(`${s.key}: skip (${s.why})`); continue; }
    if (!start) { console.log(`${s.key}: WOULD START (${s.why}). Not started: variable JIRA_WATCH_START is not "true".`); continue; }
    await call(`https://api.github.com/repos/${GITHUB_REPOSITORY}/actions/workflows/${PIPELINE_FILE}/dispatches`,
      { method: 'POST', headers: { ...gh.headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: branch, inputs: { story_id: s.key } }) },
      `Start pipeline ${s.key}`);
    console.log(`${s.key}: STARTED the story pipeline (${s.why})`);
  }
}

function selfTest() {
  const now = new Date('2026-12-20T12:00:00Z');
  const moves = [
    { key: 'SCRUM-1', movedAt: '2026-12-20T11:50:00Z' },                 // new move, no run → start
    { key: 'SCRUM-2', movedAt: '2026-12-20T11:00:00Z' },                 // run after the move → skip
    { key: 'SCRUM-3', movedAt: '2026-12-20T11:30:00Z' },                 // run only before the move (moved again) → start
    { key: 'SCRUM-4', movedAt: '2026-12-18T09:00:00Z' },                 // too old → skip
    { key: 'SCRUM-5', movedAt: null },                                   // no history → skip
    { key: 'SCRUM-6', movedAt: '2026-12-20T11:55:00Z' },                 // run for SCRUM-66 must not count → start
  ];
  const runs = [
    { title: 'Story pipeline SCRUM-2', createdAt: '2026-12-20T11:05:00Z' },
    { title: 'Story pipeline SCRUM-3', createdAt: '2026-12-20T10:00:00Z' },
    { title: 'Story pipeline SCRUM-66', createdAt: '2026-12-20T11:58:00Z' },
    { title: 'Story pipeline', createdAt: '2026-12-20T11:59:00Z' },
  ];
  const got = Object.fromEntries(pickStories(moves, runs, now).map((s) => [s.key, s.start]));
  const want = { 'SCRUM-1': true, 'SCRUM-2': false, 'SCRUM-3': true, 'SCRUM-4': false, 'SCRUM-5': false, 'SCRUM-6': true };
  const histories = [
    { created: '2026-12-19T10:00:00.000+0000', items: [{ field: 'status', toString: 'Ready For Test' }] },
    { created: '2026-12-20T09:00:00.000+0000', items: [{ field: 'status', toString: 'To Do' }] },
    { created: '2026-12-20T10:00:00.000+0000', items: [{ field: 'status', toString: 'Ready For Test' }] },
  ];
  const ok = JSON.stringify(got) === JSON.stringify(want) && lastMoveTo(histories) === '2026-12-20T10:00:00.000+0000';
  console.log(ok ? 'SELF-TEST OK' : `SELF-TEST FAILED: ${JSON.stringify(got)} ${lastMoveTo(histories)}`);
  process.exit(ok ? 0 : 1);
}

const runDirectly = !!process.argv[1] && import.meta.url.toLowerCase() === pathToFileURL(process.argv[1]).href.toLowerCase();
if (process.argv.includes('--self-test')) selfTest();
else if (runDirectly) main().catch((e) => { console.error(`::error::${e.message}`); process.exit(1); });
