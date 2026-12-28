import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatElapsedMs,
  formatDurationShort,
  parseBoldSegments,
  groupSkillsByCategory,
  getHistoryBadge,
  getHistoryMetric,
  extractAuthPayload,
} from './formatters.js';

test('formatElapsedMs pads single-digit seconds cleanly', () => {
  assert.equal(formatElapsedMs(0), '0.0s');
  assert.equal(formatElapsedMs(4200), '04.2s');
  assert.equal(formatElapsedMs(12350), '12.3s');
});

test('formatDurationShort formats ms and rounded seconds', () => {
  assert.equal(formatDurationShort(0), '—');
  assert.equal(formatDurationShort(640), '640ms');
  assert.equal(formatDurationShort(1450), '1.5s');
});

test('parseBoldSegments handles markdown and legacy bold tags safely', () => {
  const segs = parseBoldSegments('Cut p95 by **42%** using <b>Redis</b>.');
  assert.equal(segs.length, 5);
  assert.deepEqual(segs[1], { text: '42%', bold: true });
  assert.deepEqual(segs[3], { text: 'Redis', bold: true });
});

test('groupSkillsByCategory buckets known and unknown categories', () => {
  const grouped = groupSkillsByCategory([
    { name: 'Node.js', category: 'Frameworks & Libraries', source: 'ai-extracted' },
    { name: 'PostgreSQL', category: 'Databases', source: 'manual' },
    { name: 'CustomTool', category: 'Unlisted' },
  ]);
  assert.equal(grouped.get('Frameworks & Libraries').length, 1);
  assert.equal(grouped.get('Databases').length, 1);
  assert.equal(grouped.get('Other').length, 1);
});

test('getHistoryBadge and getHistoryMetric reflect job types and lifts', () => {
  assert.equal(getHistoryBadge({ type: 'ats-evaluation' }).label, 'Regex ATS');
  assert.equal(getHistoryBadge({ type: 'ats-enhancement', mode: 'jd-tailored' }).label, 'JD Enhancer');
  assert.equal(getHistoryBadge({ type: 'ats-enhancement', mode: 'normal' }).label, 'Normal Enhancer');
  assert.equal(
    getHistoryMetric({ type: 'ats-evaluation', result: { overall_score: 84, final_fit: 'Strong' } }),
    '84/100 · Strong'
  );
  assert.equal(
    getHistoryMetric({
      type: 'ats-enhancement',
      result: { current_regex_ats_score: 62, projected_ats_score_after_edits: 85 },
    }),
    '+23 Lift'
  );
});

test('extractAuthPayload extracts user and token safely', () => {
  const parsed = extractAuthPayload({ user: { _id: '1', email: 'a@b.com' }, accessToken: 'tok_123' });
  assert.equal(parsed.user.email, 'a@b.com');
  assert.equal(parsed.token, 'tok_123');
});
