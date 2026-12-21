import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { AnimatedScanJdIcon } from '../icons/AnimatedIcons';
import { EASE_SILKY, DURATION } from '../../lib/motion';

const RESUME_TERMS = [
  { label: 'Node.js', status: 'match' },
  { label: 'PostgreSQL', status: 'match' },
  { label: 'Redis', status: 'match' },
  { label: 'Docker', status: 'neutral' },
  { label: 'REST APIs', status: 'neutral' },
];

const JD_TERMS = [
  { label: 'Node.js', status: 'match' },
  { label: 'PostgreSQL', status: 'match' },
  { label: 'Redis', status: 'match' },
  { label: 'Kubernetes', status: 'gap' },
  { label: 'OpenTelemetry', status: 'gap' },
];

const EASE_OUT = EASE_SILKY;

function TermChip({ term, matched, index }) {
  const isMatch = matched && term.status === 'match';
  const isGap = matched && term.status === 'gap';

  return (
    <motion.span
      animate={{
        scale: isMatch || isGap ? [1, 1.05, 1] : 1,
      }}
      transition={{ duration: 0.28, delay: matched ? index * 0.06 : 0, ease: EASE_OUT }}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors duration-300 ${
        isMatch
          ? 'bg-success-soft border-success/35 text-success'
          : isGap
          ? 'bg-warning-soft border-warning/35 text-warning'
          : 'glass-input text-ink-secondary'
      }`}
    >
      {isMatch && <Check size={10} strokeWidth={2.2} className="shrink-0" />}
      {isGap && <AlertCircle size={10} strokeWidth={2} className="shrink-0" />}
      <span>{term.label}</span>
    </motion.span>
  );
}

function MiniDocumentFrame({ title, subtitle, heading, line, terms, phase, variant }) {
  const reduceMotion = useReducedMotion();
  const isScanning = phase === 'scanning';
  const isMatched = phase === 'matched';

  return (
    <div className="relative h-full rounded-xl glass-input p-3.5 overflow-hidden flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink truncate">
          <ImageIcon size={13} strokeWidth={1.6} className="text-ink-muted shrink-0" />
          <span className="truncate">{title}</span>
        </span>
        <span className="text-[11px] text-ink-muted shrink-0">{subtitle}</span>
      </div>

      <div className="relative flex-1 rounded-lg bg-canvas/55 border border-hairline p-3 flex flex-col gap-2 min-h-[132px] overflow-hidden">
        <div className="flex flex-col gap-0.5">
          <span className="text-[12px] font-medium text-ink truncate">{heading}</span>
          <span className="text-[11px] text-ink-muted truncate">{line}</span>
        </div>

        <div className="h-px bg-hairline" />

        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {terms.map((term, idx) => (
            <TermChip
              key={term.label}
              term={term}
              matched={isMatched}
              index={variant === 'jd' ? idx + 1 : idx}
            />
          ))}
        </div>

        {isScanning && !reduceMotion && (
          <motion.div
            aria-hidden="true"
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 132, opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 0.68,
              delay: variant === 'jd' ? 0.08 : 0,
              ease: EASE_OUT,
            }}
            className="absolute inset-x-0 top-0 h-[1.5px] bg-brand"
          />
        )}
      </div>
    </div>
  );
}

export default function DualImageTile() {
  const [phase, setPhase] = useState('idle');
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleEnter = () => {
    setHovered(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (reduceMotion) {
      setPhase('matched');
      return;
    }
    setPhase('scanning');
    timerRef.current = setTimeout(() => {
      setPhase('matched');
    }, 640);
  };

  const handleLeave = () => {
    setHovered(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    setPhase('idle');
  };

  const statusLabel =
    phase === 'scanning'
      ? 'Comparing skills across both documents...'
      : phase === 'matched'
      ? '3 matching skills · 2 missing'
      : 'Hover to compare skills';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: DURATION.reveal, ease: EASE_OUT }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      tabIndex={0}
      className="md:col-span-7 glass-surface-hover rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 overflow-hidden cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-ink-secondary">
            <AnimatedScanJdIcon
              size={14}
              hovered={hovered}
              className={
                phase === 'matched'
                  ? 'text-success'
                  : phase === 'scanning'
                  ? 'text-brand'
                  : 'text-ink-muted'
              }
            />
            <span>{statusLabel}</span>
          </span>
        </div>

        <div className="relative grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-stretch gap-2.5">
          <MiniDocumentFrame
            title="Your Resume"
            subtitle="Candidate"
            heading="Alex Rivera · Backend Eng"
            line="Cut API latency 76% at scale"
            terms={RESUME_TERMS}
            phase={phase}
            variant="resume"
          />

          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col items-center justify-center gap-2.5 px-0.5"
          >
            {[0, 1, 2].map((row) => (
              <motion.span
                key={row}
                initial={{ opacity: 0.3, scaleX: 0.7 }}
                animate={
                  phase === 'matched'
                    ? { opacity: 1, scaleX: 1 }
                    : phase === 'scanning'
                    ? { opacity: [0.3, 1, 0.3], scaleX: [0.7, 1.15, 0.7] }
                    : { opacity: 0.3, scaleX: 0.7 }
                }
                transition={{ duration: 0.42, delay: row * 0.08, ease: EASE_OUT }}
                className={`block w-4 h-[1.5px] rounded-full transition-colors duration-300 ${
                  phase === 'matched'
                    ? 'bg-success'
                    : phase === 'scanning'
                    ? 'bg-brand'
                    : 'bg-ink-muted'
                }`}
              />
            ))}
          </div>

          <MiniDocumentFrame
            title="Job Description"
            subtitle="Target Role"
            heading="Senior Backend Engineer"
            line="Distributed APIs & observability"
            terms={JD_TERMS}
            phase={phase}
            variant="jd"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-[15.5px] font-medium tracking-[-0.015em] text-ink">
          Side-by-Side Document Review
        </h3>
        <p className="text-[13.5px] font-normal text-ink-secondary leading-[1.6]">
          Upload screenshots of your resume and the role you want. Matching skills and gaps are highlighted automatically.
        </p>
      </div>
    </motion.div>
  );
}
