import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_HOLD_DURATION_MS,
  computeHoldProgress,
  buildClipPathInset,
  isPrimaryHoldTrigger,
} from './holdToDeleteUtils.js';

test('computeHoldProgress clamps between 0 and 100', () => {
  assert.equal(computeHoldProgress(-50, DEFAULT_HOLD_DURATION_MS), 0);
  assert.equal(computeHoldProgress(0, DEFAULT_HOLD_DURATION_MS), 0);
  assert.equal(computeHoldProgress(600, DEFAULT_HOLD_DURATION_MS), 50);
  assert.equal(computeHoldProgress(1200, DEFAULT_HOLD_DURATION_MS), 100);
  assert.equal(computeHoldProgress(1800, DEFAULT_HOLD_DURATION_MS), 100);
});

test('buildClipPathInset formats horizontal and vertical reveals accurately', () => {
  assert.equal(buildClipPathInset(0, 'horizontal'), 'inset(0 100% 0 0)');
  assert.equal(buildClipPathInset(40, 'horizontal'), 'inset(0 60% 0 0)');
  assert.equal(buildClipPathInset(100, 'horizontal'), 'inset(0 0% 0 0)');
  assert.equal(buildClipPathInset(0, 'vertical'), 'inset(100% 0 0 0)');
  assert.equal(buildClipPathInset(75, 'vertical'), 'inset(25% 0 0 0)');
  assert.equal(buildClipPathInset(120, 'vertical'), 'inset(0% 0 0 0)');
});

test('isPrimaryHoldTrigger allows touch/pen and only primary mouse button', () => {
  assert.equal(isPrimaryHoldTrigger('mouse', 0), true);
  assert.equal(isPrimaryHoldTrigger('mouse', 1), false);
  assert.equal(isPrimaryHoldTrigger('mouse', 2), false);
  assert.equal(isPrimaryHoldTrigger('touch', 0), true);
  assert.equal(isPrimaryHoldTrigger('pen', 0), true);
});
