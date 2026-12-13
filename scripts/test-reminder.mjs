// The unpruned-count reminder: notes are rare, and a note never moves or changes once it is placed, so the
// provider's prompt cache keeps matching the earlier messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { annotateWithUnprunedCount, REMINDER_FIRST, REMINDER_STEP } from '../dist/src/reminder.js';

const indexer = (summarized = []) => ({ isSummarized: (id) => summarized.includes(id) });
// One tool call and its result per round.
const rounds = (count) => {
  const messages = [{ role: 'user', content: [{ type: 'text', text: 'go' }] }];
  for (let n = 1; n <= count; n++) {
    messages.push({ role: 'assistant', content: [{ type: 'toolCall', id: `call-${n}`, name: 'bash', arguments: {} }] });
    messages.push({ role: 'toolResult', toolCallId: `call-${n}`, content: [{ type: 'text', text: `result ${n}` }] });
  }
  return messages;
};
const notes = (messages) => messages.flatMap((message, index) =>
  message.role === 'toolResult' && message.content.some((block) => block.text?.startsWith('<pruner-note>')) ? [index] : []);
const resultOf = (n) => 2 * n;

test('no note below the first mark, and the list is returned as it came', () => {
  const messages = rounds(REMINDER_FIRST - 1);
  assert.equal(annotateWithUnprunedCount(messages, indexer()), messages);
});

test('notes sit on the results that complete the first mark and each further step', () => {
  const annotated = annotateWithUnprunedCount(rounds(REMINDER_FIRST + 2 * REMINDER_STEP), indexer());
  assert.deepEqual(notes(annotated), [REMINDER_FIRST, REMINDER_FIRST + REMINDER_STEP, REMINDER_FIRST + 2 * REMINDER_STEP].map(resultOf));
  assert.match(annotated[resultOf(REMINDER_FIRST)].content.at(-1).text, new RegExp(`^<pruner-note>${REMINDER_FIRST} unpruned`));
});

test('a request with more messages sends every earlier message unchanged', () => {
  // What the provider cached for a request must be a prefix of the next request.
  for (let count = 1; count < REMINDER_FIRST + 3 * REMINDER_STEP; count++) {
    const before = annotateWithUnprunedCount(rounds(count), indexer());
    const after = annotateWithUnprunedCount(rounds(count + 1), indexer());
    assert.deepEqual(after.slice(0, before.length), before, `after round ${count}`);
  }
});

test('parallel calls of one turn give one note, on the last of their results', () => {
  const messages = rounds(REMINDER_FIRST - 2);
  messages.push({ role: 'assistant', content: ['a', 'b', 'c'].map((id) => ({ type: 'toolCall', id, name: 'read', arguments: {} })) });
  for (const id of ['a', 'b', 'c']) messages.push({ role: 'toolResult', toolCallId: id, content: [{ type: 'text', text: id }] });
  const annotated = annotateWithUnprunedCount(messages, indexer());
  assert.deepEqual(notes(annotated), [messages.length - 1]);
  assert.match(annotated.at(-1).content.at(-1).text, new RegExp(`^<pruner-note>${REMINDER_FIRST + 1} unpruned`));
});

test('summarized calls do not count, and the input is not mutated', () => {
  const messages = rounds(REMINDER_FIRST);
  assert.equal(annotateWithUnprunedCount(messages, indexer(['call-1'])), messages);
  const annotated = annotateWithUnprunedCount(messages, indexer());
  assert.notEqual(annotated, messages);
  assert.equal(notes(messages).length, 0);
});
