import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTACT_EMAIL,
  validateContactForm,
  formatContactMessageText,
  buildContactMailtoUrl,
} from './contactForm.js';

test('validateContactForm flags missing and invalid fields', () => {
  const result = validateContactForm({
    name: 'A',
    email: 'invalid-email',
    subject: 'Hi',
    message: 'Short',
  });

  assert.equal(result.isValid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.subject);
  assert.ok(result.errors.message);
});

test('validateContactForm passes valid trimmed input', () => {
  const result = validateContactForm({
    name: '  Alex Rivera  ',
    email: '  alex@example.com  ',
    subject: '  LaTeX PDF export question  ',
    message: '  I would like help exporting my updated resume cleanly.  ',
  });

  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.normalized.name, 'Alex Rivera');
  assert.equal(result.normalized.email, 'alex@example.com');
});

test('buildContactMailtoUrl encodes recipient, subject, and body cleanly', () => {
  const url = buildContactMailtoUrl({
    name: 'Alex Rivera',
    email: 'alex@example.com',
    subject: 'Resume Review & Export',
    message: 'Can you help with my ATS score?',
  });

  assert.ok(url.startsWith(`mailto:${CONTACT_EMAIL}?`));
  assert.ok(url.includes('subject=Resume%20Review%20%26%20Export'));
  assert.ok(url.includes('Can%20you%20help%20with%20my%20ATS%20score%3F'));
  assert.ok(url.includes('From%3A%20Alex%20Rivera%20%28alex%40example.com%29'));
  assert.ok(!url.includes('+'));
});

test('formatContactMessageText outputs readable copyable summary', () => {
  const formatted = formatContactMessageText({
    name: 'Alex Rivera',
    email: 'alex@example.com',
    subject: 'Feedback',
    message: 'Great resume roaster.',
  });

  assert.equal(
    formatted,
    'Name: Alex Rivera\nEmail: alex@example.com\nSubject: Feedback\n\nGreat resume roaster.'
  );
});
