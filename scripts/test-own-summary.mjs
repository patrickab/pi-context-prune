// context_prune with a `summary` written by the session model: the extension runs against a fake Pi with a session
// branch of two tool calls, and must prune them without a summarizer model, keep one copy of the summary, stub the
// pruned calls' arguments and results, tag pending results with their future refs and resolve those refs afterwards.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const temp = mkdtempSync(join(process.cwd(), 'node_modules', '.pruner-own-'));
const previousAgentDir = process.env.PI_CODING_AGENT_DIR;
process.env.PI_CODING_AGENT_DIR = join(temp, 'agent');
mkdirSync(join(temp, 'agent', 'context-prune'), { recursive: true });
// No summarizerModel: a summarizer call would fail, so passing proves none ran.
writeFileSync(join(temp, 'agent', 'context-prune', 'settings.json'), JSON.stringify({ enabled: true, pruneOn: 'agentic-auto', showStartupNotice: false }));
after(() => {
  if (previousAgentDir === undefined) delete process.env.PI_CODING_AGENT_DIR;
  else process.env.PI_CODING_AGENT_DIR = previousAgentDir;
  rmSync(temp, { recursive: true, force: true });
});

const { default: extension } = await import('../dist/index.js');

function fakePi() {
  const handlers = {}, tools = {}, entries = [], sent = [];
  let active = [];
  const pi = {
    on: (name, fn) => { handlers[name] = fn; },
    registerTool: (tool) => { tools[tool.name] = tool; },
    registerCommand: () => {},
    registerMessageRenderer: () => {},
    appendEntry: (customType, data) => entries.push({ type: 'custom', customType, data }),
    sendMessage: (message) => sent.push(message),
    getActiveTools: () => active,
    setActiveTools: (next) => { active = next; },
  };
  return { pi, handlers, tools, entries, sent };
}

const write = { type: 'toolCall', id: 'call-write', name: 'write', arguments: { path: '/x.ts', content: 'A'.repeat(5000) } };
const read = { type: 'toolCall', id: 'call-read', name: 'read', arguments: { path: '/y.ts' } };
const messages = [
  { role: 'user', content: [{ type: 'text', text: 'build it' }] },
  { role: 'assistant', content: [{ type: 'thinking', thinking: 'X over Y', thinkingSignature: 'sig' }, { type: 'text', text: 'writing' }, write, read] },
  { role: 'toolResult', toolCallId: 'call-write', toolName: 'write', content: [{ type: 'text', text: 'wrote 5000 bytes' }], isError: false },
  { role: 'toolResult', toolCallId: 'call-read', toolName: 'read', content: [{ type: 'text', text: 'B'.repeat(3000) }], isError: false },
];

function context(entries) {
  const branch = [...messages.map((message) => ({ type: 'message', message })), ...entries];
  return {
    cwd: temp,
    isProjectTrusted: () => false,
    ui: { notify: () => {}, setStatus: () => {}, setWidget: () => {}, theme: { fg: (_c, t) => t } },
    sessionManager: { getBranch: () => branch, getSessionId: () => 'session-1', appendCustomEntry: () => 'id', appendCustomMessageEntry: () => 'id' },
  };
}

const text = (message) => message.content.map((block) => block.text).join('\n');

test('a summary the model wrote prunes without a summarizer, once, and keeps refs retrievable', async () => {
  const { pi, handlers, tools, entries, sent } = fakePi();
  extension(pi);
  await handlers.session_start({}, context(entries));

  // Before the prune: each pending result ends with the ref it will get.
  const before = (await handlers.context({ messages }, context(entries))).messages;
  assert.match(text(before[2]), /\[ref t1\]/);
  assert.match(text(before[3]), /\[ref t2\]$|\[ref t2\]\n/);

  const summary = 'Facts\n- /x.ts written (t1)';
  const answer = await tools.context_prune.execute('call-prune', { summary }, undefined, undefined, context(entries));
  assert.equal(answer.content[0].text, 'Pruned t1–t2 (2 tool calls). Your summary replaces them in context.');

  assert.equal(sent.length, 1);
  assert.match(sent[0].content, /^<context-prune-summary>\nWritten by the context pruner, not by the user[^\n]*\n\n\[pruned t1–t2\]\nFacts\n- \/x\.ts written \(t1\)\n<\/context-prune-summary>$/);

  // After: arguments and results are stubs, and the prune call itself no longer carries the summary.
  const pruneCall = { role: 'assistant', content: [{ type: 'thinking', thinking: 'done', thinkingSignature: 'sig2' }, { type: 'toolCall', id: 'call-prune', name: 'context_prune', arguments: { summary } }] };
  const later = (await handlers.context({ messages: [...messages, pruneCall] }, context(entries))).messages;
  // The pruned turn loses its thinking; the last assistant message (the prune call's turn) would keep its own.
  assert.deepEqual(later[1].content.map((block) => block.type), ['text', 'toolCall', 'toolCall']);
  assert.deepEqual(later[1].content.slice(1).map((block) => block.arguments), [{}, {}]);
  assert.equal(text(later[2]), '[pruned]');
  assert.equal(text(later[3]), '[pruned]');
  assert.equal(later[4].content[0].type, 'thinking');
  assert.deepEqual(later[4].content[1].arguments, {});

  const recovered = await tools.context_tree_query.execute('q', { toolCallIds: ['t1'] }, undefined, undefined, context(entries));
  assert.match(recovered.content[0].text, /"content": "A{100}/);
});

test('without a summary nothing is pruned and no summarizer runs', async () => {
  const { pi, handlers, tools, entries, sent } = fakePi();
  extension(pi);
  await handlers.session_start({}, context(entries));

  for (const params of [{}, { summary: '  ' }]) {
    const answer = await tools.context_prune.execute('call-prune', params, undefined, undefined, context(entries));
    assert.equal(answer.content[0].text, 'Nothing pruned: pass your summary of the pending tool calls in `summary`.');
  }
  assert.equal(sent.length, 0);
  assert.deepEqual(tools.context_prune.parameters.required, ['summary']);
});

test('a host that hides the pruning tools also hides their prompt, refs and reminder', async () => {
  const { pi, handlers } = fakePi();
  extension(pi);
  await handlers.session_start({}, context([]));
  assert.ok(pi.getActiveTools().includes('context_prune'));
  pi.setActiveTools(pi.getActiveTools().filter((name) => name !== 'context_prune' && name !== 'context_fold'));

  assert.equal(await handlers.before_agent_start({ systemPrompt: 'base' }, context([])), undefined);
  const result = await handlers.context({ messages }, context([]));
  const shown = (result?.messages ?? messages).filter((message) => message.role === 'toolResult').map(text).join('\n');
  assert.doesNotMatch(shown, /\[ref t|pruner-note/);

  pi.setActiveTools([...pi.getActiveTools(), 'context_prune']);
  assert.match((await handlers.before_agent_start({ systemPrompt: 'base' }, context([]))).systemPrompt, /Context Prune/);
});

test('a turn another extension starts before session_start ran still goes out pruned and with the prompt', async () => {
  const { pi, handlers } = fakePi();
  extension(pi);
  // No session_start yet: the config must load before the request is shaped, not fall back to the defaults (off).
  const result = await handlers.context({ messages }, context([]));
  assert.ok(result, 'the context hook shaped the request');
  assert.match(text(result.messages[2]), /\[ref t1\]/);
  assert.match((await handlers.before_agent_start({ systemPrompt: 'base' }, context([]))).systemPrompt, /Context Prune/);
});
