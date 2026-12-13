// Conversation folding: turn refs, fold rules (raw window, no partial overlap, two tiers), ledger supersede, the
// request rewrite and unfolding by fold id.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFolds, planFolds, tagTurns, turnNumbers, unfold, annotateFoldNote, FOLD_RAW_TURNS } from '../dist/src/folds.js';

// Ten turns: user q{n} at timestamp n*10, assistant reply at n*10+1.
const turns = 10;
const messages = [];
for (let n = 1; n <= turns; n++) {
  messages.push({ role: 'user', content: [{ type: 'text', text: `question ${n}` }], timestamp: n * 10 });
  messages.push({ role: 'assistant', content: [{ type: 'text', text: `answer ${n}` }], timestamp: n * 10 + 1 });
}
const branchOf = (msgs, folds = []) => [...msgs.map((message) => ({ type: 'message', message })), ...folds.map((details) => ({ type: 'custom_message', customType: 'context-fold', details }))];
const foldMessages = (folds) => folds.map((details) => ({ role: 'custom', customType: 'context-fold', content: '', display: false, details, timestamp: 999 }));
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
  const once = applyFolds([...messages, ...foldMessages(qa)]);
  // Two fold blocks replace q1–q4 (8 messages); the fold custom messages leave their own position.
  assert.equal(once.length, messages.length - 8 + 2);
  assert.match(text(once[0]), /## Canvas brainstorm\nideas\nLedger:\n- \[L1\] use Postgres/);
  assert.match(text(once[1]), /## Canvas architecture/);
  assert.equal(text(once[2]), 'question 5');

  const [epoch] = planFolds(branchOf(messages, qa), [{ title: 'First iteration', from: 'q1', to: 'q5', summary: 'it', ledger: ['use SQLite instead'], supersedes: ['L1'] }]).folds;
  const twice = applyFolds([...messages, ...foldMessages([...qa, epoch])]);
  assert.equal(twice.length, messages.length - 10 + 1);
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
