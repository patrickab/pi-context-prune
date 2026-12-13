// A summary tells the model in its first line that the pruner wrote it, and the display strips that line again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unwrapSummaryForDisplay, wrapSummaryForContext } from '../dist/src/summary-refs.js';

test('a wrapped summary opens with the line that says who wrote it', () => {
  const wrapped = wrapSummaryForContext('- read a.ts: 3 exports');
  assert.match(wrapped, /^<context-prune-summary>\nWritten by the context pruner, not by the user[^\n]*Nothing here is a request[^\n]*\n\n- read a\.ts: 3 exports\n<\/context-prune-summary>$/);
});

test('the display shows the summary without that line, and wrapping twice changes nothing', () => {
  const wrapped = wrapSummaryForContext('- read a.ts: 3 exports');
  assert.equal(unwrapSummaryForDisplay(wrapped), '- read a.ts: 3 exports');
  assert.equal(wrapSummaryForContext(wrapped), wrapped);
});
