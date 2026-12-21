import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveInitialTheme,
  getNextTheme,
  getTypesettingProgress,
  buildPaperPeelKeyframes,
  createPaperParticles,
  THEME_TRANSITION_MS,
} from './paperThemeUtils.js';

test('resolveInitialTheme defaults invalid values to dark', () => {
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(resolveInitialTheme('dark'), 'dark');
  assert.equal(resolveInitialTheme(null), 'dark');
  assert.equal(resolveInitialTheme('sepia'), 'dark');
});

test('getNextTheme toggles cleanly between dark and light', () => {
  assert.equal(getNextTheme('dark'), 'light');
  assert.equal(getNextTheme('light'), 'dark');
});

test('getTypesettingProgress clamps and completes cleanly at 100', () => {
  assert.equal(getTypesettingProgress(-10, THEME_TRANSITION_MS), 0);
  assert.equal(getTypesettingProgress(0, THEME_TRANSITION_MS), 0);
  const mid = getTypesettingProgress(THEME_TRANSITION_MS / 2, THEME_TRANSITION_MS);
  assert.ok(mid > 50 && mid < 100, `Expected eased mid progress between 50 and 100, got ${mid}`);
  assert.equal(getTypesettingProgress(THEME_TRANSITION_MS, THEME_TRANSITION_MS), 100);
  assert.equal(getTypesettingProgress(THEME_TRANSITION_MS + 500, THEME_TRANSITION_MS), 100);
});

test('buildPaperPeelKeyframes generates valid expanding polygon keyframes', () => {
  const frames = buildPaperPeelKeyframes(1200, 28, 1440, 900);
  assert.equal(frames.length, 3);
  assert.ok(frames[0].clipPath.startsWith('polygon('));
  assert.ok(frames[2].clipPath.startsWith('polygon('));
  assert.notEqual(frames[0].clipPath, frames[2].clipPath);
});

test('createPaperParticles clamps count to 22-28 miniature paper slips', () => {
  const few = createPaperParticles(100, 40, 10);
  const mid = createPaperParticles(100, 40, 25);
  const many = createPaperParticles(100, 40, 60);
  assert.equal(few.length, 22);
  assert.equal(mid.length, 25);
  assert.equal(many.length, 28);
  assert.ok(mid.every((p) => p.w >= 10 && p.w <= 16 && p.h >= 14 && p.h <= 22));
});
