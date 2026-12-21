import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import GlassButton from '../components/ui/GlassButton';
import ContactGlobe from '../components/ui/ContactGlobe';
import {
  AnimatedMailIcon,
  AnimatedSendIcon,
  AnimatedCopyIcon,
  AnimatedCheckIcon,
} from '../components/icons/AnimatedIcons';
import {
  CONTACT_EMAIL,
  validateContactForm,
  formatContactMessageText,
  buildContactMailtoUrl,
} from '../utils/contactForm';
import { EASE_SILKY, DURATION } from '../lib/motion';

const EASE_OUT = EASE_SILKY;

async function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export default function Contact() {
  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedState, setSubmittedState] = useState(null);
  const [tileHovered, setTileHovered] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [messageCopied, setMessageCopied] = useState(false);
  const [copyEmailHovered, setCopyEmailHovered] = useState(false);

  const emailTimerRef = useRef(null);
  const messageTimerRef = useRef(null);
  const submitTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (emailTimerRef.current) clearTimeout(emailTimerRef.current);
      if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const handleFieldChange = (field) => (e) => {
    const value = e.target.value;
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(CONTACT_EMAIL);
    if (!ok) return;
    setEmailCopied(true);
    if (emailTimerRef.current) clearTimeout(emailTimerRef.current);
    emailTimerRef.current = setTimeout(() => setEmailCopied(false), 2000);
  };

  const handleCopyMessage = async () => {
    if (!submittedState) return;
    const ok = await copyToClipboard(submittedState.plainText);
    if (!ok) return;
    setMessageCopied(true);
    if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
    messageTimerRef.current = setTimeout(() => setMessageCopied(false), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateContactForm(formValues);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const mailtoUrl = buildContactMailtoUrl(validation.normalized);
    const plainText = formatContactMessageText(validation.normalized);

    submitTimerRef.current = setTimeout(() => {
      const link = document.createElement('a');
      link.href = mailtoUrl;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setSubmittedState({
        mailtoUrl,
        plainText,
        subject: validation.normalized.subject,
      });
      setIsSubmitting(false);
    }, 240);
  };

  const handleReset = () => {
    setSubmittedState(null);
    setMessageCopied(false);
    setErrors({});
    setFormValues({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.surface, ease: EASE_OUT }}
      className="w-full max-w-6xl mx-auto px-2 sm:px-0 py-10 sm:py-16 lg:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        <div className="flex flex-col gap-7">
          <div className="flex flex-col gap-5">
            <div
              onMouseEnter={() => setTileHovered(true)}
              onMouseLeave={() => setTileHovered(false)}
              className="w-12 h-12 rounded-2xl glass-elevated flex items-center justify-center border-t border-white/25 dark:border-white/20"
            >
              <AnimatedMailIcon size={22} hovered={tileHovered} className="text-accent" />
            </div>

            <div className="flex flex-col gap-3">
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.08] text-ink">
                Contact us
              </h1>
              <p className="text-[15px] leading-relaxed text-ink-secondary max-w-md">
                Have a question about resume reviews, LaTeX exports, or feedback on Graph CV? Send a
                message directly and we will get back to you.
              </p>
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-2 pl-4 flex items-center justify-between gap-3 max-w-md">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-[14.5px] font-medium text-ink hover:text-accent transition-colors duration-150 truncate"
            >
              {CONTACT_EMAIL}
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              onMouseEnter={() => setCopyEmailHovered(true)}
              onMouseLeave={() => setCopyEmailHovered(false)}
              aria-label={emailCopied ? 'Email copied' : 'Copy email address'}
              className="glass-btn-secondary inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[11px] text-[13px] font-medium shrink-0 cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                {emailCopied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: DURATION.micro, ease: EASE_OUT }}
                    className="inline-flex items-center gap-1.5 text-(--pass-text)"
                  >
                    <AnimatedCheckIcon size={14} drawOnMount />
                    <span>Copied</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: DURATION.micro, ease: EASE_OUT }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <AnimatedCopyIcon size={14} hovered={copyEmailHovered} />
                    <span>Copy</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>

          <ContactGlobe />
        </div>

        <div className="glass-surface rounded-3xl p-6 sm:p-8 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 text-ink opacity-[0.05] dark:opacity-[0.04] bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:radial-gradient(ellipse_78%_90%_at_50%_0%,#000_32%,transparent_100%)]"
          />

          <div className="relative z-10">
            <AnimatePresence mode="wait">
              {submittedState ? (
                <motion.div
                  key="confirmation"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: DURATION.surface, ease: EASE_OUT }}
                  className="py-6 flex flex-col gap-5"
                >
                  <div className="w-11 h-11 rounded-2xl glass-elevated flex items-center justify-center text-(--pass-text)">
                    <AnimatedCheckIcon size={20} drawOnMount />
                  </div>

                  <div className="flex flex-col gap-2">
                    <h2 className="text-xl font-semibold tracking-[-0.02em] text-ink">
                      Draft opened for {CONTACT_EMAIL}
                    </h2>
                    <p className="text-[14.5px] leading-relaxed text-ink-secondary">
                      Your email app was launched with your subject and message prefilled. If it did
                      not open automatically, use the button below or copy your message.
                    </p>
                  </div>

                  <div className="rounded-2xl glass-input p-4 flex flex-col gap-1">
                    <span className="text-[12.5px] font-medium text-ink-muted">Subject</span>
                    <span className="text-[14.5px] font-medium text-ink break-words">
                      {submittedState.subject}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <GlassButton
                      as="a"
                      href={submittedState.mailtoUrl}
                      variant="primary"
                      size="md"
                      icon={AnimatedMailIcon}
                      className="flex-1"
                    >
                      Open email draft
                    </GlassButton>
                    <GlassButton
                      variant="secondary"
                      size="md"
                      onClick={handleCopyMessage}
                      icon={messageCopied ? AnimatedCheckIcon : AnimatedCopyIcon}
                      className="flex-1"
                    >
                      {messageCopied ? 'Copied' : 'Copy message'}
                    </GlassButton>
                  </div>

                  <GlassButton
                    variant="ghost"
                    size="sm"
                    onClick={handleReset}
                    className="self-start -ml-4"
                  >
                    Send another message
                  </GlassButton>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                  className="flex flex-col gap-5"
                >
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-name" className="text-[13.5px] font-medium text-ink">
                      Full name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Your name"
                      value={formValues.name}
                      onChange={handleFieldChange('name')}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className="glass-input h-11 w-full rounded-xl px-3.5 text-[14.5px] text-ink placeholder:text-ink-muted"
                    />
                    {errors.name && (
                      <p id="contact-name-error" className="text-[12.5px] text-(--crit-text)">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-email" className="text-[13.5px] font-medium text-ink">
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={formValues.email}
                      onChange={handleFieldChange('email')}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className="glass-input h-11 w-full rounded-xl px-3.5 text-[14.5px] text-ink placeholder:text-ink-muted"
                    />
                    {errors.email && (
                      <p id="contact-email-error" className="text-[12.5px] text-(--crit-text)">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-subject" className="text-[13.5px] font-medium text-ink">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      placeholder="How can we help?"
                      value={formValues.subject}
                      onChange={handleFieldChange('subject')}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                      className="glass-input h-11 w-full rounded-xl px-3.5 text-[14.5px] text-ink placeholder:text-ink-muted"
                    />
                    {errors.subject && (
                      <p id="contact-subject-error" className="text-[12.5px] text-(--crit-text)">
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-message" className="text-[13.5px] font-medium text-ink">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      placeholder="Share details about your question or feedback..."
                      value={formValues.message}
                      onChange={handleFieldChange('message')}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="glass-input w-full rounded-xl px-3.5 py-3 text-[14.5px] leading-relaxed text-ink placeholder:text-ink-muted resize-y"
                    />
                    {errors.message && (
                      <p id="contact-message-error" className="text-[12.5px] text-(--crit-text)">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-1">
                    <GlassButton
                      variant="primary"
                      size="md"
                      fullWidth
                      type="submit"
                      icon={AnimatedSendIcon}
                      loading={isSubmitting}
                      loadingText="Opening draft..."
                    >
                      Send Message
                    </GlassButton>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
