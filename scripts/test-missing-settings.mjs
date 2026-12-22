// A session that starts without the global settings file runs with the defaults (pruning off) and would resend its
// whole history: session_start must warn the user once, naming the expected path, without touching the session or
// the model's context. An existing file decides otherwise, whatever keys it holds.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const temp = mkdtempSync(join(process.cwd(), 'node_modules', '.pruner-missing-'));
const previousAgentDir = process.env.PI_CODING_AGENT_DIR;
process.env.PI_CODING_AGENT_DIR = join(temp, 'agent');
const settingsPath = join(temp, 'agent', 'context-prune', 'settings.json');
after(() => {
  if (previousAgentDir === undefined) delete process.env.PI_CODING_AGENT_DIR;
  else process.env.PI_CODING_AGENT_DIR = previousAgentDir;
  rmSync(temp, { recursive: true, force: true });
});

const { default: extension } = await import('../dist/index.js');

const earlierPrune = {
  type: 'custom',
  customType: 'context-prune-index',
  data: { toolCalls: [{ toolCallId: 'call-old', toolName: 'read', args: {}, resultText: 'old', isError: false, turnIndex: 0, timestamp: 0 }] },
};

async function startSession(settings, branch) {
  rmSync(settingsPath, { force: true });
  if (settings !== undefined) {
    mkdirSync(join(temp, 'agent', 'context-prune'), { recursive: true });
    writeFileSync(settingsPath, JSON.stringify(settings));
  }
  const handlers = {}, entries = [], sent = [], notifications = [];
  let active = [];
  const pi = {
    on: (name, fn) => { handlers[name] = fn; },
    registerTool: () => {},
    registerCommand: () => {},
    registerMessageRenderer: () => {},
    appendEntry: (customType, data) => entries.push({ customType, data }),
    sendMessage: (message) => sent.push(message),
    getActiveTools: () => active,
    setActiveTools: (next) => { active = next; },
  };
  const appendedToSession = [];
  const ctx = {
    cwd: temp,
    isProjectTrusted: () => false,
    ui: { notify: (text, level) => notifications.push({ text, level }), setStatus: () => {}, setWidget: () => {}, theme: { fg: (_c, t) => t } },
    sessionManager: {
      getBranch: () => branch,
      getSessionId: () => 'session-1',
      appendCustomEntry: (...args) => { appendedToSession.push(args); return 'id'; },
      appendCustomMessageEntry: (...args) => { appendedToSession.push(args); return 'id'; },
    },
  };
  extension(pi);
  await handlers.session_start({}, ctx);
  return { warnings: notifications.filter((n) => n.level === 'warning'), entries, sent, appendedToSession };
}

const cases = [
  { name: 'no settings file', settings: undefined, branch: [], warns: true },
  { name: 'no settings file, branch with earlier prunes', settings: undefined, branch: [earlierPrune], warns: true },
  { name: 'settings file with enabled: false', settings: { enabled: false }, branch: [], warns: false },
  { name: 'settings file without an enabled key', settings: { showStartupNotice: false }, branch: [], warns: false },
  { name: 'settings file with enabled: true', settings: { enabled: true, showStartupNotice: false }, branch: [], warns: false },
];

for (const { name, settings, branch, warns } of cases) {
  test(`${name}: ${warns ? 'one warning' : 'no warning'}`, async () => {
    const { warnings, entries, sent, appendedToSession } = await startSession(settings, branch);
    if (!warns) {
      assert.equal(warnings.length, 0);
      return;
    }
    assert.equal(warnings.length, 1);
    assert.ok(warnings[0].text.includes(settingsPath), `warning names ${settingsPath}: ${warnings[0].text}`);
    assert.deepEqual(entries, []);
    assert.deepEqual(sent, []);
    assert.deepEqual(appendedToSession, []);
  });
}
