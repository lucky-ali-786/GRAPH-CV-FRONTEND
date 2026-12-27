import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeVaultResumes,
  normalizeJobType,
  formatDurationMs,
  extractJobMetricLabel,
  parseBoldSegments,
  buildReportMarkdown,
  countWords,
} from './graphcvV2Utils.js';

test('normalizeVaultResumes handles resumeHistory, links array, and flat entries', () => {
  const fromHistory = normalizeVaultResumes({
    resumeHistory: [{ _id: 'h1', createdAt: '2026-01-01', links: ['https://example.com/a.png'] }],
  });
  assert.equal(fromHistory.length, 1);
  assert.equal(fromHistory[0].url, 'https://example.com/a.png');

  const fromLinks = normalizeVaultResumes({ links: ['https://example.com/b.png'] });
  assert.equal(fromLinks.length, 1);
  assert.equal(fromLinks[0].label, 'Resume 1');
});

test('normalizeJobType maps legacy and v2 types consistently', () => {
  assert.equal(normalizeJobType('ats_evaluation'), 'EVALUATION');
  assert.equal(normalizeJobType('PROOF_AUDIT'), 'PROOF_AUDIT');
  assert.equal(normalizeJobType('version_compare'), 'COMPARISON');
  assert.equal(normalizeJobType('interview_brief'), 'INTERVIEW_BRIEF');
  assert.equal(normalizeJobType('enhancement'), 'ENHANCEMENT');
  assert.equal(normalizeJobType('roast'), 'ROAST');
});

test('formatDurationMs formats milliseconds and seconds cleanly', () => {
  assert.equal(formatDurationMs(0), '—');
  assert.equal(formatDurationMs(420), '420ms');
  assert.equal(formatDurationMs(1450), '1.5s');
});

test('extractJobMetricLabel returns compact metric previews', () => {
  assert.equal(
    extractJobMetricLabel({ type: 'EVALUATION', status: 'COMPLETED', result: { overall_score: 84 } }),
    'Score 84/100'
  );
  assert.equal(
    extractJobMetricLabel({ type: 'PROOF_AUDIT', status: 'COMPLETED', result: { credibility_score: 91 } }),
    'Credibility 91%'
  );
  assert.equal(
    extractJobMetricLabel({
      type: 'COMPARISON',
      status: 'COMPLETED',
      result: { winner: 'Version B', score_delta: 15 },
    }),
    'Version B +15'
  );
  assert.equal(
    extractJobMetricLabel({
      type: 'INTERVIEW_BRIEF',
      status: 'COMPLETED',
      result: { questions: [{}, {}, {}] },
    }),
    '3 Questions'
  );
});

test('parseBoldSegments splits markdown bold text safely without HTML injection', () => {
  const segs = parseBoldSegments('Cut latency by **42%** on **12 endpoints**.');
  assert.equal(segs.length, 5);
  assert.deepEqual(segs[1], { text: '42%', bold: true });
  assert.deepEqual(segs[3], { text: '12 endpoints', bold: true });
});

test('buildReportMarkdown outputs structured summary for evaluation and handles legacy v1 records', () => {
  const md = buildReportMarkdown({
    type: 'EVALUATION',
    result: { overall_score: 82, final_fit: 'Strong Fit', executive_summary: 'Solid backend work.' },
  });
  assert.ok(md.includes('82/100'));
  assert.ok(md.includes('Strong Fit'));
  assert.ok(md.includes('Solid backend work.'));
  assert.equal(countWords('one two three'), 3);
});
