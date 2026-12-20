// =====================================================================
// report-summary.mjs: turns test results into a short report for one story
// =====================================================================
//
// WHAT IT DOES
//   1. Reads the raw Playwright results: reports/results.json
//      (a big file with every test from every story).
//   2. Keeps only the tests of one story, found by its tag. e.g. @SCRUM-2
//   3. Writes work/<STORY-ID>/report.md with:
//      - totals: passed, failed, flaky, skipped
//      - one row per test: name, status, time, error
//      - an empty "Why tests failed" table. Claude fills it in.
//
// WHEN IT RUNS
//   In Step 5 (/run-tests), right after the tests run.
//
// HOW TO RUN IT YOURSELF
//   node scripts/report-summary.mjs SCRUM-2
//
// WHY A SCRIPT
//   Counting and making tables is the same every time. Claude only does
//   the part that needs thinking: why each test failed.
// =====================================================================

import fs from 'node:fs';
import path from 'node:path';

const storyId = process.argv[2];
const resultsFile = process.argv[3] || 'reports/results.json';
if (!storyId) { console.error('Usage: node scripts/report-summary.mjs <STORY-ID> [results.json]'); process.exit(1); }
if (!fs.existsSync(resultsFile)) { console.error(`${resultsFile} not found. Run the tests first.`); process.exit(1); }

const results = JSON.parse(fs.readFileSync(resultsFile, 'utf8'));
const clean = s => (s || '').replace(/\u001b\[[0-9;]*m/g, '').split(/\r?\n/)[0].replace(/\|/g, '\\|').slice(0, 200);
const rows = [];

function walk(suite) {
  for (const spec of suite.specs || []) {
    const tagged = (spec.tags || []).some(t => t.replace(/^@/, '') === storyId);
    // Fallback: file name starts with "<STORY-ID>_". e.g. SCRUM-7_Register.feature.spec.js (not SCRUM-70_...)
    const fileName = (spec.file || '').split(/[\\/]/).pop();
    if (!tagged && !fileName.startsWith(`${storyId}_`)) continue;
    for (const t of spec.tests || []) {
      const last = t.results?.[t.results.length - 1] || {};
      const status = t.status === 'flaky' ? 'flaky' : (last.status || 'skipped');
      rows.push({ title: spec.title, project: t.projectName, status, seconds: ((last.duration || 0) / 1000).toFixed(1), error: clean(last.error?.message) });
    }
  }
  for (const child of suite.suites || []) walk(child);
}
(results.suites || []).forEach(walk);

const count = s => rows.filter(r => r.status === s).length;
const failed = rows.filter(r => ['failed', 'timedOut', 'interrupted'].includes(r.status)).length;
const lines = [
  `# Test report: ${storyId}`,
  '',
  `Run: ${new Date().toISOString()}`,
  '',
  `Total: ${rows.length} | Passed: ${count('passed')} | Failed: ${failed} | Flaky: ${count('flaky')} | Skipped: ${count('skipped')}`,
  '',
  '| Test | Project | Status | Time (s) | Error |',
  '|---|---|---|---|---|',
  ...rows.map(r => `| ${r.title} | ${r.project} | ${r.status} | ${r.seconds} | ${r.error} |`),
  '',
  '## Why tests failed',
  '',
  '| Test | Reason (Test code problem / App bug / Setup problem) | Detail |',
  '|---|---|---|',
  '',
];

const out = path.join('work', storyId, 'report.md');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join('\n'));
console.log(lines.join('\n'));
console.log(`Saved ${out}`);
