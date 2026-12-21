import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EVALUATION_NODES,
  JUDGE_VERDICT_DEFAULT_NOTE,
  getNodeStatusNote,
  getSamplePairLabel,
} from './landingShowcase.js';

test('getNodeStatusNote returns specific node verdict or default judge note', () => {
  assert.equal(getNodeStatusNote(EVALUATION_NODES, null), JUDGE_VERDICT_DEFAULT_NOTE);
  assert.equal(
    getNodeStatusNote(EVALUATION_NODES, 'ats-skills'),
    'Reviews technical skills, layout clarity, and reading order.'
  );
  assert.equal(
    getNodeStatusNote(EVALUATION_NODES, 'unknown'),
    JUDGE_VERDICT_DEFAULT_NOTE
  );
});

test('getSamplePairLabel switches cleanly between idle and scanned states', () => {
  assert.equal(getSamplePairLabel(false), 'Hover to compare skills');
  assert.equal(getSamplePairLabel(true), 'Matching skills detected across both documents');
});
