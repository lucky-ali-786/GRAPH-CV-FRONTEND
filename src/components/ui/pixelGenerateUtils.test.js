import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PIXEL_CELL_SIZE,
  PIXEL_CELL_GAP,
  PIXEL_STEP,
  PIXEL_IDLE_ALPHA,
  getModeDefaults,
  buildPixelGrid,
  computeTargetPixelAlpha,
  formatPixelFillStyle,
} from './pixelGenerateUtils.js';

test('getModeDefaults returns exact defaults for roast, enhancer, and ats modes', () => {
  assert.deepEqual(getModeDefaults('roast'), {
    label: 'Generate Roast',
    loadingLabel: 'Roasting resume...',
  });
  assert.deepEqual(getModeDefaults('enhancer'), {
    label: 'Enhance Resume',
    loadingLabel: 'Enhancing resume...',
  });
  assert.deepEqual(getModeDefaults('ats'), {
    label: 'Evaluate ATS',
    loadingLabel: 'Evaluating ATS...',
  });
});

test('buildPixelGrid uses 4px cells with 2px gaps across bounds', () => {
  assert.equal(PIXEL_CELL_SIZE, 4);
  assert.equal(PIXEL_CELL_GAP, 2);
  assert.equal(PIXEL_STEP, 6);

  const cells = buildPixelGrid(18, 12);
  assert.equal(cells.length, 6);
  assert.equal(cells[0].x, 0);
  assert.equal(cells[0].y, 0);
  assert.equal(cells[1].x, 6);
  assert.equal(cells[0].alpha, PIXEL_IDLE_ALPHA);
});

test('computeTargetPixelAlpha elevates pixels near pointer on hover and returns idle at rest', () => {
  const cells = buildPixelGrid(120, 48);
  const targetCell = cells.find((c) => c.cx >= 60 && c.cy >= 24);
  const idle = computeTargetPixelAlpha({
    cell: targetCell,
    timeSec: 1.2,
    nowMs: 1200,
    width: 120,
    height: 48,
    hovering: false,
    pointerX: 60,
    pointerY: 24,
    isLoading: false,
    ripples: [],
  });
  const hovered = computeTargetPixelAlpha({
    cell: targetCell,
    timeSec: 1.2,
    nowMs: 1200,
    width: 120,
    height: 48,
    hovering: true,
    pointerX: targetCell.cx,
    pointerY: targetCell.cy,
    isLoading: false,
    ripples: [],
  });
  assert.equal(idle, PIXEL_IDLE_ALPHA);
  assert.ok(hovered > 0.18);
});

test('computeTargetPixelAlpha sweeps during loading and bursts on click ripple', () => {
  const cell = { x: 54, y: 18, cx: 56, cy: 20, phase: 0, isIce: false, alpha: PIXEL_IDLE_ALPHA };
  const loadingAlpha = computeTargetPixelAlpha({
    cell,
    timeSec: 0.58,
    nowMs: 580,
    width: 120,
    height: 48,
    hovering: false,
    pointerX: -100,
    pointerY: -100,
    isLoading: true,
    ripples: [],
  });
  const rippleAlpha = computeTargetPixelAlpha({
    cell,
    timeSec: 0.1,
    nowMs: 100,
    width: 120,
    height: 48,
    hovering: false,
    pointerX: -100,
    pointerY: -100,
    isLoading: false,
    ripples: [{ x: 56, y: 20, start: 100 }],
  });
  assert.ok(loadingAlpha > PIXEL_IDLE_ALPHA);
  assert.ok(rippleAlpha > 0.3);
});

test('formatPixelFillStyle outputs white or ice-cobalt rgba string', () => {
  assert.equal(formatPixelFillStyle(0.25, false), 'rgba(255, 255, 255, 0.250)');
  assert.equal(formatPixelFillStyle(0.35, true), 'rgba(191, 219, 254, 0.350)');
});
