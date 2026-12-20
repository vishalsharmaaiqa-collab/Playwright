// =====================================================================
// validate-artifact.mjs: checks every file the agents save
// =====================================================================
//
// WHAT IT DOES
//   Each time Claude saves a file, this script checks it is correct.
//   Something wrong? It sends the error back to Claude, and Claude must fix it.
//   e.g. the test designer forgets AC4 → this replies "AC4 has no test case".
//
// WHAT IT CHECKS
//   - story.json      : has storyId, title and ACs
//   - analysis.json   : all fields are there, ACs are numbered AC1, AC2, ...
//   - testcases.csv   : right columns, IDs like TC-01, no duplicates,
//                       valid Type and Priority, every AC has a test case
//   - review.md       : line 1 is "Status: APPROVED" or "Status: CHANGES_NEEDED"
//   - *.feature       : has the @STORY-ID tag, one scenario per test case
//                       (named "TC-01 ..."), valid Gherkin
//   - *.steps.ts      : no waitForTimeout, every Given/When/Then has step code,
//                       no step defined twice, code compiles
//   - *.spec.ts       : has the @STORY-ID tag, no waitForTimeout, code compiles
//   Any other file is skipped.
//
// WHEN IT RUNS
//   Automatically, after every file save. It is set up as a hook in
//   .claude/settings.json. You never run it yourself.
//
// WHY A SCRIPT
//   Same check every time, instant, and costs no AI tokens.
// =====================================================================

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const COLUMNS = ['ID', 'StoryId', 'Summary', 'Type', 'Priority', 'Preconditions', 'Steps', 'TestData', 'Expected', 'Actual', 'AC'];
const TYPES = ['Positive', 'Negative', 'Edge'];
const PRIORITIES = ['High', 'Medium', 'Low'];

let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { process.exit(0); }
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const abs = path.resolve(root, filePath);
const rel = path.relative(root, abs).split(path.sep).join('/');
const errors = [];

// Windows editors may add a BOM. Strip it before parsing.
const readText = file => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');

function readJson(file) {
  try { return JSON.parse(readText(file)); }
  catch (e) { errors.push(`Invalid JSON: ${e.message}`); return null; }
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim()));
}

function checkStory() {
  const s = readJson(abs);
  if (!s) return;
  if (!s.storyId) errors.push('"storyId" is missing');
  if (!s.title) errors.push('"title" is missing');
  if (!Array.isArray(s.acceptanceCriteria) || !s.acceptanceCriteria.length) errors.push('"acceptanceCriteria" must be a non-empty list');
}

function checkAnalysis() {
  const a = readJson(abs);
  if (!a) return;
  for (const f of ['storyId', 'title', 'summary']) if (typeof a[f] !== 'string' || !a[f]) errors.push(`"${f}" must be a non-empty string`);
  for (const f of ['users', 'acceptanceCriteria', 'rules', 'dependencies', 'testData', 'risks', 'questions']) {
    if (!Array.isArray(a[f])) errors.push(`"${f}" must be a list`);
  }
  if (Array.isArray(a.acceptanceCriteria)) {
    if (!a.acceptanceCriteria.length) errors.push('"acceptanceCriteria" is empty');
    a.acceptanceCriteria.forEach((ac, i) => {
      if (!/^AC\d+$/.test(ac.id || '')) errors.push(`acceptanceCriteria[${i}].id must look like AC1`);
      if (!ac.text) errors.push(`acceptanceCriteria[${i}].text is empty`);
    });
  }
}

function checkTestCases() {
  const [header, ...data] = parseCsv(readText(abs));
  if (!header || header.map(h => h.trim()).join(',') !== COLUMNS.join(',')) {
    errors.push(`Header must be: ${COLUMNS.join(',')}`);
    return;
  }
  if (!data.length) errors.push('No test cases found');
  const ids = new Set();
  const covered = new Set();
  data.forEach((r, i) => {
    const where = `Row ${i + 2}`;
    if (r.length !== COLUMNS.length) { errors.push(`${where}: expected ${COLUMNS.length} columns, found ${r.length}. Quote cells that contain commas.`); return; }
    const tc = Object.fromEntries(COLUMNS.map((c, j) => [c, r[j].trim()]));
    if (!/^TC-\d{2,}$/.test(tc.ID)) errors.push(`${where}: ID "${tc.ID}" must look like TC-01`);
    if (ids.has(tc.ID)) errors.push(`${where}: duplicate ID ${tc.ID}`);
    ids.add(tc.ID);
    if (!TYPES.includes(tc.Type)) errors.push(`${tc.ID}: Type must be one of ${TYPES.join(', ')}`);
    if (!PRIORITIES.includes(tc.Priority)) errors.push(`${tc.ID}: Priority must be one of ${PRIORITIES.join(', ')}`);
    for (const c of ['StoryId', 'Summary', 'Steps', 'Expected', 'AC']) if (!tc[c]) errors.push(`${tc.ID}: ${c} is empty`);
    tc.AC.split(/[;,\s]+/).filter(Boolean).forEach(ac => covered.add(ac));
  });

  const analysisFile = path.join(path.dirname(abs), 'analysis.json');
  if (!fs.existsSync(analysisFile)) return;
  const a = readJson(analysisFile);
  const acs = a?.acceptanceCriteria || [];
  const known = new Set(acs.map(ac => ac.id));
  // An AC with an open question (e.g. "AC5: ...") is on hold, so it may have no test case yet.
  const onHold = new Set((a?.questions || []).map(q => String(q).match(/^(AC\d+)\s*:/)?.[1]).filter(Boolean));
  for (const ac of acs) if (!onHold.has(ac.id) && !covered.has(ac.id)) errors.push(`${ac.id} has no test case`);
  for (const ac of covered) if (!known.has(ac)) errors.push(`AC "${ac}" is not in analysis.json`);
}

function checkReview() {
  const first = readText(abs).split(/\r?\n/).find(l => l.trim());
  if (!/^Status:\s*(APPROVED|CHANGES_NEEDED)\s*$/.test(first || '')) {
    errors.push('First line must be "Status: APPROVED" or "Status: CHANGES_NEEDED"');
  }
}

function checkSpec() {
  const code = readText(abs);
  if (/waitForTimeout\s*\(/.test(code)) errors.push('Do not use waitForTimeout. Use await expect(...). It waits on its own.');
  // File name is <STORY-ID>_<Feature>.spec.ts, e.g. SCRUM-7_Register.spec.ts. Story ID = part before "_".
  const storyId = path.basename(abs).replace(/\.spec\.ts$/, '').split('_')[0];
  if (rel.startsWith('tests/stories/') && !code.includes(`@${storyId}`)) errors.push(`Add the tag '@${storyId}' to test.describe`);
  try {
    execSync(`npx playwright test "${rel}" --list --project="QA - Chromium"`, { cwd: root, stdio: 'pipe', timeout: 110000 });
  } catch (e) {
    const out = `${e.stdout || ''}${e.stderr || ''}`.trim().split(/\r?\n/).slice(-20).join('\n');
    errors.push(`Spec does not compile or load:\n${out}`);
  }
}

// Last lines of a command's output, for error messages.
const tail = e => `${e.stdout || ''}${e.stderr || ''}`.trim().split(/\r?\n/).slice(-20).join('\n');

// Runs `npx bddgen` for one story. missing = 'fail-on-gen' also reports steps with no step code.
function bddgen(storyId, missing) {
  const env = { ...process.env, BDD_MISSING_STEPS: missing };
  execSync(`npx bddgen --tags "@${storyId}"`, { cwd: root, stdio: 'pipe', timeout: 110000, env });
}

// features/<STORY-ID>_<Feature>.feature (written in Step 3)
function checkFeature() {
  const text = readText(abs);
  const storyId = path.basename(abs).replace(/\.feature$/, '').split('_')[0];
  const featureAt = text.search(/^\s*Feature:/m);
  if (featureAt < 0) { errors.push('No "Feature:" line'); return; }
  if (!new RegExp(`@${storyId}(\\s|$)`).test(text.slice(0, featureAt))) errors.push(`Add the tag @${storyId} on the line above "Feature:"`);
  if (!new RegExp(`^\\s*Feature:\\s*${storyId}:`, 'm').test(text)) errors.push(`"Feature:" name must start with "${storyId}:"`);

  // One scenario per test case, named "TC-01 ...".
  const names = [...text.matchAll(/^\s*Scenario(?: Outline)?:\s*(.*)$/gm)].map(m => m[1].trim());
  if (!names.length) errors.push('No scenarios found');
  const ids = [];
  for (const n of names) {
    const id = n.match(/^(TC-\d{2,})\s/)?.[1];
    if (!id) errors.push(`Scenario "${n}" must start with its test case ID. e.g. "TC-01 ..."`);
    else if (ids.includes(id)) errors.push(`Two scenarios for ${id}`);
    else ids.push(id);
  }
  const csvFile = path.join(root, 'work', storyId, 'testcases.csv');
  if (fs.existsSync(csvFile)) {
    const tcIds = parseCsv(readText(csvFile)).slice(1).map(r => (r[0] || '').trim());
    for (const id of tcIds) if (!ids.includes(id)) errors.push(`${id} is in testcases.csv but has no scenario`);
    for (const id of ids) if (!tcIds.includes(id)) errors.push(`${id} is not in testcases.csv`);
  }

  // Gherkin must be valid. Step code may not exist yet (Step 3), so missing steps are fine here.
  if (!errors.length) {
    try { bddgen(storyId, 'fail-on-run'); }
    catch (e) { errors.push(`Feature file is not valid Gherkin:\n${tail(e)}`); }
  }
}

// tests/steps/<STORY-ID>_<Feature>.steps.ts (written in Step 4)
function checkSteps() {
  const code = readText(abs);
  if (/waitForTimeout\s*\(/.test(code)) errors.push('Do not use waitForTimeout. Use await expect(...). It waits on its own.');
  const name = path.basename(abs);
  if (name === 'fixtures.ts') return;
  if (!/^[A-Z]+-\d+_.+\.steps\.ts$/.test(name)) { errors.push('Step file name must be <STORY-ID>_<Feature>.steps.ts. e.g. SCRUM-7_Register.steps.ts'); return; }
  const storyId = name.split('_')[0];
  if (!fs.readdirSync(path.join(root, 'features')).some(f => f.startsWith(`${storyId}_`) && f.endsWith('.feature'))) return;
  try {
    // Every Given/When/Then of the story must have step code, and no step text may be defined twice.
    bddgen(storyId, 'fail-on-gen');
    execSync(`npx playwright test --grep "@${storyId}" --list --project="QA - Chromium"`, { cwd: root, stdio: 'pipe', timeout: 110000 });
  } catch (e) {
    errors.push(`Step code does not match the feature file, or does not compile:\n${tail(e)}`);
  }
}

if (/^work\/[^/]+\/story\.json$/.test(rel)) checkStory();
else if (/^work\/[^/]+\/analysis\.json$/.test(rel)) checkAnalysis();
else if (/^work\/[^/]+\/testcases\.csv$/.test(rel)) checkTestCases();
else if (/^work\/[^/]+\/review\.md$/.test(rel)) checkReview();
else if (/^features\/.*\.feature$/.test(rel)) checkFeature();
else if (/^tests\/steps\/.*\.ts$/.test(rel)) checkSteps();
else if (/^tests\/.*\.spec\.ts$/.test(rel)) checkSpec();

if (errors.length) {
  console.error(`Validation failed for ${rel}:\n- ${errors.join('\n- ')}`);
  process.exit(2);
}
