export const CONTACT_EMAIL = 'luckyali7666@gmail.com';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(values) {
  const name = (values?.name || '').trim();
  const email = (values?.email || '').trim();
  const subject = (values?.subject || '').trim();
  const message = (values?.message || '').trim();

  const errors = {};

  if (!name) {
    errors.name = 'Please enter your full name.';
  } else if (name.length < 2) {
    errors.name = 'Name should be at least 2 characters.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Please add a short subject.';
  } else if (subject.length < 3) {
    errors.subject = 'Subject should be at least 3 characters.';
  }

  if (!message) {
    errors.message = 'Please share your message.';
  } else if (message.length < 10) {
    errors.message = 'Message should be at least 10 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalized: { name, email, subject, message },
  };
}

export function formatContactMessageText(values) {
  const name = (values?.name || '').trim();
  const email = (values?.email || '').trim();
  const subject = (values?.subject || '').trim();
  const message = (values?.message || '').trim();

  return [
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    '',
    message,
  ].join('\n');
}

export function buildContactMailtoUrl(values) {
  const subject = (values?.subject || '').trim();
  const name = (values?.name || '').trim();
  const email = (values?.email || '').trim();
  const message = (values?.message || '').trim();

  const body = [
    message,
    '',
    `From: ${name} (${email})`,
  ].join('\n');

  const query = new URLSearchParams({
    subject,
    body,
  });

  return `mailto:${CONTACT_EMAIL}?${query.toString().replace(/\+/g, '%20')}`;
}
