// Turns Claude Code's "stream-json" output into a readable log, line by line, as it happens.
// Used in GitHub Actions so the log shows every tool call and its result, not only the final summary.
//
// Run:  npx @anthropic-ai/claude-code -p "..." --output-format stream-json --verbose | node scripts/ci-stream-log.mjs
// Test: node scripts/ci-stream-log.mjs --self-test
import readline from 'node:readline';

const MAX_INPUT = 300;   // characters of a tool call's input to show
const MAX_RESULT = 500;  // characters of a tool result to show
const MAX_TEXT = 800;    // characters of Claude's own text to show

const flat = (x) => {
  if (x == null) return '';
  if (typeof x === 'string') return x;
  if (Array.isArray(x)) return x.map((b) => (b && typeof b.text === 'string' ? b.text : JSON.stringify(b))).join(' ');
  return JSON.stringify(x);
};
const cut = (s, n) => {
  const one = String(s).replace(/\s+/g, ' ').trim();
  return one.length > n ? one.slice(0, n) + ' …' : one;
};

// Returns the lines to print for one line of stream-json output.
export function describe(line) {
  let j;
  try { j = JSON.parse(line); } catch { return line.trim() ? [line] : []; }
  const out = [];
  const who = j.parent_tool_use_id ? '  [agent] ' : '';

  if (j.type === 'system' && j.subtype === 'init') {
    out.push('=== Claude started');
    for (const s of j.mcp_servers || []) out.push(`MCP server: ${s.name} = ${s.status}${s.source ? ` (${s.source})` : ''}`);
    const counts = {};
    for (const t of j.tools || []) {
      const m = /^mcp__(.+?)__/.exec(t);
      const key = m ? `mcp__${m[1]}` : 'built-in';
      counts[key] = (counts[key] || 0) + 1;
    }
    out.push('Tools: ' + Object.entries(counts).map(([k, v]) => `${k}=${v}`).join(', '));
    return out;
  }

  const blocks = j.message && Array.isArray(j.message.content) ? j.message.content : [];
  for (const b of blocks) {
    if (b.type === 'tool_use') out.push(`${who}TOOL CALL   ${b.name} ${cut(JSON.stringify(b.input || {}), MAX_INPUT)}`);
    else if (b.type === 'tool_result') out.push(`${who}RESULT ${b.is_error ? '[ERROR]' : '[ok]   '} ${cut(flat(b.content), MAX_RESULT)}`);
    else if (b.type === 'text' && j.type === 'assistant' && b.text && b.text.trim()) out.push(`${who}CLAUDE: ${cut(b.text, MAX_TEXT)}`);
  }

  if (j.type === 'result') {
    out.push(`=== Claude finished: ${j.subtype || ''}${j.is_error ? ' (error)' : ''}, ${j.num_turns ?? '?'} turns`);
    if (j.result) out.push('', j.result);
  }
  return out;
}

function selfTest() {
  const lines = [
    '{"type":"system","subtype":"init","mcp_servers":[{"name":"atlassian","status":"connected"},{"name":"claude.ai Atlassian","status":"needs-auth"}],"tools":["Read","mcp__atlassian__getJiraIssue","mcp__atlassian__search"]}',
    '{"type":"assistant","message":{"content":[{"type":"text","text":"Reading the story."},{"type":"tool_use","name":"mcp__atlassian__getJiraIssue","input":{"issueIdOrKey":"SCRUM-15"}}]}}',
    '{"type":"user","message":{"content":[{"type":"tool_result","is_error":true,"content":[{"type":"text","text":"needs authorization"}]}]}}',
    '{"type":"assistant","parent_tool_use_id":"x1","message":{"content":[{"type":"tool_use","name":"Write","input":{"file_path":"work/SCRUM-15/analysis.json"}}]}}',
    '{"type":"result","subtype":"success","is_error":false,"num_turns":4,"result":"| SCRUM-15 | done |"}',
    'not json',
  ];
  const got = lines.flatMap(describe).join('\n');
  const want = [
    'MCP server: atlassian = connected',
    'MCP server: claude.ai Atlassian = needs-auth',
    'Tools: built-in=1, mcp__atlassian=2',
    'CLAUDE: Reading the story.',
    'TOOL CALL   mcp__atlassian__getJiraIssue {"issueIdOrKey":"SCRUM-15"}',
    'RESULT [ERROR] needs authorization',
    '  [agent] TOOL CALL   Write',
    '=== Claude finished: success, 4 turns',
    '| SCRUM-15 | done |',
    'not json',
  ];
  const missing = want.filter((w) => !got.includes(w));
  console.log(got);
  console.log(missing.length ? `FAIL, missing: ${JSON.stringify(missing)}` : 'PASS');
  process.exit(missing.length ? 1 : 0);
}

if (process.argv[2] === '--self-test') selfTest();
else {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => { for (const l of describe(line)) console.log(l); });
}
