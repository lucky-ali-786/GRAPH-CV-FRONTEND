import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Mail,
  ArrowUpRight,
  Clock,
  LifeBuoy,
  Send,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  Github,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastProvider';
import SiteNavbar from '../components/layout/SiteNavbar';
import Footer from '../components/layout/Footer';
import SegmentedControl from '../components/ui/SegmentedControl';
import CopyButton from '../components/ui/CopyButton';
import { GridContainer, GridBand, WorkspaceHeaderBand } from '../components/ui/GridLayout';
import GridButton from '../components/ui/GridButton';

const CONTACT_CONFIG = {
  email: 'luckyali7666@gmail.com',
  githubUrl: 'https://github.com/lucky-ali-786',
  linkedinUrl: 'https://linkedin.com/in/lucky-ali-82b499331',
};

const TOPIC_OPTIONS = [
  { value: 'general', label: 'General' },
  { value: 'bug', label: 'Bug Report' },
  { value: 'feature', label: 'Feature Request' },
  { value: 'feedback', label: 'Feedback' },
];

const TOPIC_MAP = {
  bug: 'bug',
  feature: 'feature',
  feedback: 'feedback',
  general: 'general',
};

const MAX_MESSAGE = 1000;

export default function ContactPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const initialTopic = TOPIC_MAP[String(searchParams.get('topic') || '').toLowerCase()] || 'general';
  const [topic, setTopic] = useState(initialTopic);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState(null);

  useEffect(() => {
    const paramTopic = TOPIC_MAP[String(searchParams.get('topic') || '').toLowerCase()];
    if (paramTopic) setTopic(paramTopic);
  }, [searchParams]);

  useEffect(() => {
    if (user?.name && !name) setName(user.name);
    if (user?.email && !email) setEmail(user.email);
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!cleanSubject) {
      setError('Please include a short subject.');
      return;
    }
    if (cleanMessage.length < 15) {
      setError('Please write at least 15 characters in your message.');
      return;
    }

    const payload = {
      topic,
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    };

    setSubmitting(true);
    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;

    try {
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error('Could not deliver your message. Please try emailing directly.');
        }
        toast({ title: 'Message sent', description: 'We reply within 24 hours.', tone: 'success' });
        setSubmittedPayload({ ...payload, delivered: true });
      } else {
        await new Promise((resolve) => setTimeout(resolve, 500));
        setSubmittedPayload({ ...payload, delivered: false });
      }
    } catch (err) {
      setError(err.message || 'Submission failed.');
      toast({ title: 'Submission failed', description: err.message, tone: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubject('');
    setMessage('');
    setError('');
    setSubmittedPayload(null);
  };

  const topicLabel = TOPIC_OPTIONS.find((t) => t.value === (submittedPayload?.topic || topic))?.label || 'General';
  const formattedBody = submittedPayload
    ? `Topic: ${topicLabel}\nFrom: ${submittedPayload.name} <${submittedPayload.email}>\n\n${submittedPayload.message}`
    : '';
  const mailtoHref = submittedPayload
    ? `mailto:${CONTACT_CONFIG.email}?subject=${encodeURIComponent(
        `[${topicLabel}] ${submittedPayload.subject}`
      )}&body=${encodeURIComponent(formattedBody)}`
    : `mailto:${CONTACT_CONFIG.email}`;

  return (
    <div className="relative min-h-screen bg-[#0A0D0C] text-[#EDEDED] overflow-x-clip flex flex-col">
      <div aria-hidden="true" className="obsidian-ambient" />

      <SiteNavbar />

      <main className="relative z-10 flex-1 flex flex-col">
        <GridContainer className="flex-1 flex flex-col">
          <WorkspaceHeaderBand
            eyebrow="Contact"
            title="Get in touch with Graph CV"
            description="Questions about your account, a bug to report, or a feature idea for your resume workflow? Send us a note."
          />

          <GridBand crosshairs borderBottom={false} className="flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07] h-full">
              <div className="lg:col-span-5 flex flex-col divide-y divide-white/[0.07]">
                <div className="px-5 sm:px-6 lg:px-8 py-6 flex flex-col gap-4 bg-[#0A0D0C]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#111614] border border-white/[0.08] flex items-center justify-center">
                        <Mail size={14} strokeWidth={1.65} className="text-[#3ECF8E]" />
                      </div>
                      <span className="text-sm font-medium text-[#EDEDED]">Direct Email</span>
                    </div>
                    <CopyButton text={CONTACT_CONFIG.email} label="Copy" copiedLabel="Copied" size="xs" />
                  </div>

                  <div className="rounded-lg bg-[#070A09] border border-white/[0.07] px-3.5 py-2.5 font-mono text-[13px] text-[#EDEDED] break-all">
                    {CONTACT_CONFIG.email}
                  </div>

                  <a
                    href={`mailto:${CONTACT_CONFIG.email}`}
                    className="group w-fit inline-flex items-center gap-1.5 text-xs font-medium text-[#8E9994] hover:text-[#3ECF8E] transition-colors duration-150"
                  >
                    <span>Open Mail App</span>
                    <ArrowUpRight
                      size={13}
                      strokeWidth={1.65}
                      className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </div>

                <a
                  href={CONTACT_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group px-5 sm:px-6 lg:px-8 py-6 bg-[#0A0D0C] hover:bg-[#141A17] flex items-center justify-between gap-4 transition-colors duration-150"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#111614] border border-white/[0.08] flex items-center justify-center shrink-0">
                      <Github size={15} strokeWidth={1.65} className="text-[#EDEDED]" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-sm font-medium text-[#EDEDED]">GitHub</span>
                      <span className="font-mono text-[11px] text-[#5C6963] truncate">
                        github.com/lucky-ali-786
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.65}
                    className="text-[#8E9994] group-hover:text-[#3ECF8E] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>

                <div className="px-5 sm:px-6 lg:px-8 py-6 bg-[#0A0D0C] flex flex-col gap-4 flex-1">
                  <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-white/[0.07]">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C6963]">
                      <Clock size={12} strokeWidth={1.65} />
                      <span>Typical Reply</span>
                    </span>
                    <span className="font-mono text-xs text-[#3ECF8E]">Within 24h</span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C6963]">
                      <LifeBuoy size={12} strokeWidth={1.65} />
                      <span>Support Topics</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {['Account Help', 'Bug Reports', 'Feature Ideas'].map((label) => (
                        <span
                          key={label}
                          className="px-2.5 py-1 rounded-[5px] bg-[#070A09] border border-white/[0.08] font-mono text-[11px] text-[#8E9994]"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#111614]/45 px-5 sm:px-6 lg:px-10 py-8 sm:py-10">
                <AnimatePresence mode="wait">
                  {submittedPayload ? (
                    <motion.div
                      key="confirmed"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="flex flex-col gap-5"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 flex items-center justify-center shrink-0">
                          <CheckCircle2 size={18} strokeWidth={1.65} className="text-[#3ECF8E]" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <h2 className="font-display text-xl font-semibold text-[#EDEDED]">
                            {submittedPayload.delivered ? 'Message sent' : 'Message prepared'}
                          </h2>
                          <p className="text-sm text-[#8E9994] leading-relaxed">
                            {submittedPayload.delivered
                              ? 'Thanks for reaching out. We received your note and typically reply within 24 hours.'
                              : 'Your message is ready. Open your mail app or copy it below to send directly.'}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-lg bg-[#070A09] border border-white/[0.08] p-4 font-mono text-xs text-[#8E9994] whitespace-pre-wrap leading-relaxed">
                        {formattedBody}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <GridButton
                          as="a"
                          href={mailtoHref}
                          variant="primary"
                          size="md"
                          leftIcon={Mail}
                        >
                          Send via Email Client
                        </GridButton>
                        <CopyButton
                          text={formattedBody}
                          label="Copy Formatted Message"
                          copiedLabel="Copied Message"
                          className="h-10 px-4"
                        />
                        <GridButton
                          variant="secondary"
                          size="md"
                          onClick={resetForm}
                          leftIcon={RotateCcw}
                          leftIconEffect="spin"
                        >
                          Send Another Message
                        </GridButton>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      onSubmit={handleSubmit}
                      className="flex flex-col gap-5"
                      noValidate
                    >
                      <div className="flex flex-col gap-2">
                        <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                          Topic
                        </span>
                        <SegmentedControl
                          options={TOPIC_OPTIONS}
                          value={topic}
                          onChange={setTopic}
                          layoutId="contact-topic-pill"
                          size="sm"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="contact-name" className="text-xs font-medium text-[#8E9994]">
                            Name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Alex Chen"
                            className="h-11 rounded-lg bg-[#070A09] border border-white/[0.08] px-3.5 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none transition-colors duration-150"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="contact-email" className="text-xs font-medium text-[#8E9994]">
                            Email
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="h-11 rounded-lg bg-[#070A09] border border-white/[0.08] px-3.5 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none transition-colors duration-150"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="contact-subject" className="text-xs font-medium text-[#8E9994]">
                          Subject
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          required
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="How can we help?"
                          className="h-11 rounded-lg bg-[#070A09] border border-white/[0.08] px-3.5 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none transition-colors duration-150"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label htmlFor="contact-message" className="text-xs font-medium text-[#8E9994]">
                            Message
                          </label>
                          <span className="font-mono text-[10.5px] text-[#5C6963] tabular-nums">
                            {message.length} / {MAX_MESSAGE}
                          </span>
                        </div>
                        <textarea
                          id="contact-message"
                          rows={5}
                          required
                          maxLength={MAX_MESSAGE}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Share details about your question, bug report, or idea..."
                          className="rounded-lg bg-[#070A09] border border-white/[0.08] px-3.5 py-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none resize-none transition-colors duration-150"
                        />
                      </div>

                      {error && (
                        <div className="rounded-lg bg-[#F43F5E]/15 border border-[#F43F5E]/30 px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#F43F5E]">
                          <AlertCircle size={14} strokeWidth={1.65} className="shrink-0" />
                          <span>{error}</span>
                        </div>
                      )}

                      <GridButton
                        type="submit"
                        variant="glass"
                        size="lg"
                        loading={submitting}
                        leftIcon={Send}
                        leftIconEffect="external"
                        className="w-full sm:w-fit px-6"
                      >
                        {submitting ? 'Preparing message...' : 'Send Message'}
                      </GridButton>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </GridBand>
        </GridContainer>
      </main>

      <Footer />
    </div>
  );
}
