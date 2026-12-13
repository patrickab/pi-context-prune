// Conversation folding: turn refs, fold rules (raw window, no partial overlap, two tiers), ledger supersede, the
// request rewrite and unfolding by fold id.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFolds, planFolds, tagTurns, turnNumbers, unfold, annotateFoldNote, foldsWaiting, FOLD_RAW_TURNS } from '../dist/src/folds.js';

// Ten turns: user q{n} at timestamp n*10, assistant reply at n*10+1.
const turns = 10;
const messages = [];
for (let n = 1; n <= turns; n++) {
  messages.push({ role: 'user', content: [{ type: 'text', text: `question ${n}` }], timestamp: n * 10 });
  messages.push({ role: 'assistant', content: [{ type: 'text', text: `answer ${n}` }], timestamp: n * 10 + 1 });
}
const branchOf = (msgs, folds = []) => [...msgs.map((message) => ({ type: 'message', message })), ...folds.map((details) => ({ type: 'custom_message', customType: 'context-fold', details }))];
const foldMessages = (folds) => folds.map((details) => ({ role: 'custom', customType: 'context-fold', content: '', display: false, details, timestamp: 999 }));
// The user's next message: folds apply only once one follows them.
const next = { role: 'user', content: [{ type: 'text', text: 'next' }], timestamp: 1000 };
const text = (message) => message.content.map((block) => block.text).join('\n');

test('user messages carry turn refs', () => {
  const tagged = tagTurns(messages, turnNumbers(branchOf(messages)));
  assert.match(text(tagged[0]), /\[turn q1\]$/);
  assert.match(text(tagged[18]), /\[turn q10\]$/);
  assert.equal(tagged[1], messages[1]);
});

test('fold rules: raw window, ranges, partial overlap, two tiers', () => {
  const branch = branchOf(messages);
  const last = turns - FOLD_RAW_TURNS;
  assert.match(planFolds(branch, [{ title: 'A', from: 'q1', to: `q${last + 1}`, summary: 's' }]).error, /stay raw/);
  assert.match(planFolds(branch, [{ title: 'A', from: 'q3', to: 'q2', summary: 's' }]).error, /not a turn range/);
  assert.match(planFolds(branch, [{ title: 'A', from: 'q1', to: 'q3', summary: 's' }, { title: 'B', from: 'q3', to: 'q4', summary: 's' }]).error, /overlaps/);

  const first = planFolds(branch, [
    { title: 'Canvas brainstorm', from: 'q1', to: 'q2', summary: 'ideas', ledger: ['use Postgres'] },
    { title: 'Canvas architecture', from: 'q3', to: 'q4', summary: 'arch' },
  ]);
  assert.deepEqual(first.folds.map((f) => [f.id, f.kind, f.fromTurn, f.toTurn]), [['f1', 'qa', 1, 2], ['f2', 'qa', 3, 4]]);
  assert.deepEqual(first.folds[0].ledger, [{ id: 'L1', text: 'use Postgres' }]);

  const withFolds = branchOf(messages, first.folds);
  assert.match(planFolds(withFolds, [{ title: 'X', from: 'q2', to: 'q5', summary: 's' }]).error, /cuts through fold f1/);

  const epoch = planFolds(withFolds, [{ title: 'First iteration', from: 'q1', to: 'q5', summary: 'it', ledger: ['use SQLite instead'], supersedes: ['L1'] }]);
  const [e] = epoch.folds;
  assert.equal(e.kind, 'epoch');
  assert.deepEqual(e.children, ['f1', 'f2']);
  // Children's ledger is copied forward unchanged, then the new entry.
  assert.deepEqual(e.ledger.map((entry) => entry.id), ['L1', 'L2']);
  assert.deepEqual(e.supersedes, ['L1']);

  const withEpoch = branchOf(messages, [...first.folds, e]);
  assert.match(planFolds(withEpoch, [{ title: 'Y', from: 'q1', to: 'q6', summary: 's' }]).error, /two tiers/);
  assert.match(planFolds(withFolds, [{ title: 'Z', from: 'q5', to: 'q5', summary: 's', supersedes: ['L9'] }]).error, /unknown ledger/);
});

test('the request shows each top-level fold once, in place of its turns, without superseded ledger entries', () => {
  const qa = planFolds(branchOf(messages), [
    { title: 'Canvas brainstorm', from: 'q1', to: 'q2', summary: 'ideas', ledger: ['use Postgres'] },
    { title: 'Canvas architecture', from: 'q3', to: 'q4', summary: 'arch' },
  ]).folds;
  const once = applyFolds([...messages, ...foldMessages(qa), next]);
  // Two fold blocks replace q1–q4 (8 messages); the fold custom messages leave their own position.
  assert.equal(once.length, messages.length - 8 + 2 + 1);
  assert.match(text(once[0]), /## Canvas brainstorm\nideas\nLedger:\n- \[L1\] use Postgres/);
  assert.match(text(once[1]), /## Canvas architecture/);
  assert.equal(text(once[2]), 'question 5');

  const [epoch] = planFolds(branchOf(messages, qa), [{ title: 'First iteration', from: 'q1', to: 'q5', summary: 'it', ledger: ['use SQLite instead'], supersedes: ['L1'] }]).folds;
  const twice = applyFolds([...messages, ...foldMessages([...qa, epoch]), next]);
  assert.equal(twice.length, messages.length - 10 + 1 + 1);
  assert.match(text(twice[0]), /## First iteration/);
  assert.doesNotMatch(text(twice[0]), /Postgres/);
  assert.match(text(twice[0]), /\[L2\] use SQLite instead/);
  assert.equal(text(twice[1]), 'question 6');
});

test('a fold unfolds one level by its id', () => {
  const qa = planFolds(branchOf(messages), [{ title: 'Canvas brainstorm', from: 'q1', to: 'q2', summary: 'ideas' }]).folds;
  const [epoch] = planFolds(branchOf(messages, qa), [{ title: 'First iteration', from: 'q1', to: 'q3', summary: 'it' }]).folds;
  const branch = branchOf(messages, [...qa, epoch]);
  const out = unfold(branch, epoch.id);
  assert.match(out, /## Canvas brainstorm/);
  assert.match(out, /### q3 user\n\nquestion 3/);
  assert.doesNotMatch(out, /question 1/);
  assert.match(unfold(branch, 'f1'), /### q1 user\n\nquestion 1[\s\S]*answer 2/);
  assert.equal(unfold(branch, 'f9'), undefined);
});

test('a fold note appears only above the threshold', () => {
  assert.equal(annotateFoldNote(messages, 1000), messages);
  assert.match(text(annotateFoldNote(messages.slice(0, 1), 250_000)[0]), /<fold-note>Context holds about 250k tokens/);
});

test('one message per call, later ids replace earlier ones, pending folds count', () => {
  const branch = branchOf(messages);
  const first = planFolds(branch, [
    { title: 'A', from: 'q1', to: 'q2', summary: 'a' },
    { title: 'B', from: 'q3', to: 'q4', summary: 'b' },
  ]).folds;
  // Both folds in one message fold the request.
  const batched = [...messages, { role: 'custom', customType: 'context-fold', content: '', display: false, details: { folds: first }, timestamp: 999 }, next];
  const out = applyFolds(batched);
  assert.equal(out.filter((m) => /<context-fold/.test(text(m))).length, 2);

  // A second call before the first message landed continues ids and sees the pending folds.
  const second = planFolds(branch, [{ title: 'C', from: 'q5', to: 'q6', summary: 'c' }], branch, first);
  assert.equal(second.folds[0].id, 'f3');
  assert.match(planFolds(branch, [{ title: 'X', from: 'q2', to: 'q3', summary: 's' }], branch, first).error, /cuts through/);

  // Duplicate ids from old sessions: the later plan wins.
  const redo = { ...first[1], title: 'B again' };
  const dup = applyFolds([...foldMessages(first), ...messages.slice(4), ...foldMessages([redo]), next].sort((a, b) => a.timestamp - b.timestamp));
  assert.equal(dup.filter((m) => /B again/.test(text(m))).length, 1);
  assert.equal(dup.filter((m) => /## B$/m.test(text(m))).length, 0);
});

test('a request never ends with an assistant message after folding', () => {
  const folds = planFolds(branchOf(messages), [{ title: 'A', from: 'q1', to: 'q2', summary: 'a' }]).folds;
  const out = applyFolds([...messages, ...foldMessages(folds)]);
  assert.equal(out.at(-1).role, 'user');
  assert.equal(applyFolds(messages).at(-1).role, 'assistant');
});

test('folds of the current turn wait for the next user message', () => {
  const folds = planFolds(branchOf(messages), [{ title: 'A', from: 'q1', to: 'q2', summary: 'a' }]).folds;
  const fold = foldMessages([folds])[0];
  fold.details = { folds };
  // Written after the latest user message: the request keeps its turns (prefix unchanged, cache warm).
  const toolResult = { role: 'toolResult', content: [{ type: 'text', text: 'Folded f1.' }], timestamp: 998 };
  const midTurn = applyFolds([...messages, fold, toolResult]);
  assert.deepEqual(midTurn, [...messages, toolResult]);
  assert.equal(foldsWaiting([...messages, fold, toolResult]), true);
  // The next user message brings it in.
  const later = applyFolds([...messages, fold, toolResult, next]);
  assert.match(text(later[0]), /## A/);
  assert.equal(foldsWaiting([...messages, fold, toolResult, next]), false);
});
