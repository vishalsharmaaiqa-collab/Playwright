// =====================================================================
// read-local-stories-and-beautify.mjs: reads Story-Details.txt
// =====================================================================
//
// WHAT IT DOES
//   1. Reads the stories written in Story-Details.txt.
//   2. Prints them as clean JSON: title, area, priority, ACs, dependencies, notes.
//   3. Adds "storyId" to stories already created in Jira (e.g. "SCRUM-2").
//      Not created yet? storyId is null.
//   It only reads. It does NOT create anything in Jira.
//
// WHEN IT RUNS
//   - Step 1 (/create-story): to list the stories and skip ones already in Jira.
//   - When you give a story title instead of an ID: to find its story ID.
//
// HOW TO RUN IT YOURSELF
//   node scripts/read-local-stories-and-beautify.mjs                  (all stories)
//   node scripts/read-local-stories-and-beautify.mjs --title "login"  (one story)
//
// WHY A SCRIPT
//   It reads the file the same way every time, so no AC is missed or mixed up.
// =====================================================================

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const titleIndex = args.indexOf('--title');
const titleFilter = titleIndex >= 0 ? (args[titleIndex + 1] || '').toLowerCase() : '';
const file = args.find((a, i) => !a.startsWith('--') && i !== titleIndex + 1) || 'Story-Details.txt';

const FIELDS = { story: 'title', area: 'area', priority: 'priority', 'as a': 'asA', 'i want': 'iWant', 'so that': 'soThat' };
const LISTS = { 'acceptance criteria': 'acceptanceCriteria', dependencies: 'dependencies', notes: 'notes' };

function parseBlock(block) {
  const story = { title: '', area: '', priority: '', asA: '', iWant: '', soThat: '', acceptanceCriteria: [], dependencies: [], notes: [] };
  let list = null;
  for (const raw of block.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('-')) {
      if (list) story[list].push(line.slice(1).trim());
      continue;
    }
    const match = line.match(/^([A-Za-z ]+):\s*(.*)$/);
    if (!match) continue;
    const label = match[1].trim().toLowerCase();
    if (LISTS[label]) { list = LISTS[label]; continue; }
    list = null;
    if (FIELDS[label]) story[FIELDS[label]] = match[2].trim();
  }
  return story;
}

function createdStoryIds() {
  const ids = {};
  if (!fs.existsSync('work')) return ids;
  for (const dir of fs.readdirSync('work')) {
    const storyFile = path.join('work', dir, 'story.json');
    if (!fs.existsSync(storyFile)) continue;
    try {
      const s = JSON.parse(fs.readFileSync(storyFile, 'utf8').replace(/^\uFEFF/, ''));
      if (s.title) ids[s.title.toLowerCase()] = s.storyId || dir;
    } catch { /* ignore broken files */ }
  }
  return ids;
}

const text = fs.readFileSync(file, 'utf8')
  .split(/\r?\n/)
  .filter(line => !line.trim().startsWith('#'))
  .join('\n');

const ids = createdStoryIds();
const stories = text
  .split(/^\s*---\s*$/m)
  .filter(block => /^\s*Story:/m.test(block))
  .map(parseBlock)
  .map(s => ({ storyId: ids[s.title.toLowerCase()] || null, ...s }))
  .filter(s => !titleFilter || s.title.toLowerCase().includes(titleFilter));

console.log(JSON.stringify(stories, null, 2));
