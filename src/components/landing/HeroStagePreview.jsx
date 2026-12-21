import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

import { EASE_SILKY, EASE_AMBIENT, DURATION } from '../../lib/motion';

const EASE_OUT = EASE_SILKY;
const SMOOTH_SETTLE = { duration: DURATION.ui, ease: EASE_SILKY };

const REVIEW_NODES = [
  {
    id: 'content',
    label: 'Content Review',
    score: '85/100',
    subtitle: 'Clearer structure and phrasing',
    cascadeDelay: 0,
  },
  {
    id: 'impact',
    label: 'Impact Polish',
    score: '89/100',
    subtitle: 'Stronger quantified bullets',
    cascadeDelay: 0.28,
  },
  {
    id: 'jd-align',
    label: 'JD Alignment',
    score: '92/100',
    subtitle: 'Matched key role skills',
    cascadeDelay: 0.56,
  },
];

const DEFAULT_OUTPUT = {
  key: 'default',
  score: '82/100',
  subtitle: 'Rewrites and PDF export',
};

function getOutputState(activeStage) {
  const matched = REVIEW_NODES.find((node) => node.id === activeStage);
  if (matched) {
    return { key: matched.id, score: matched.score, subtitle: matched.subtitle };
  }
  return DEFAULT_OUTPUT;
}

function AnimatedInputImageIcon({ active, reduceMotion }) {
  return (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-200 ${active ? 'text-brand' : 'text-ink-muted'}`}
    >
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <motion.circle
        cx="8.5"
        cy="9.2"
        r="1.4"
        fill="currentColor"
        stroke="none"
        animate={active && !reduceMotion ? { scale: [1, 1.28, 1] } : { scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        style={{ transformOrigin: '8.5px 9.2px' }}
      />
      <motion.path
        d="m21 15.5-4.8-4.6L6.5 20"
        initial={{ pathLength: 1, opacity: 1 }}
        animate={
          active && !reduceMotion
            ? { pathLength: [0.35, 1], opacity: [0.5, 1] }
            : { pathLength: 1, opacity: 1 }
        }
        transition={{ duration: 0.48, ease: EASE_OUT }}
      />
    </svg>
  );
}

function AnimatedVerdictMergeIcon({ active, reduceMotion }) {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-brand shrink-0"
    >
      <motion.path
        d="M6 6v3.5c0 1.4 1.1 2.5 2.5 2.5H12v6"
        initial={{ pathLength: 1, opacity: 0.9 }}
        animate={
          active && !reduceMotion
            ? { pathLength: [0.2, 1], opacity: [0.45, 1] }
            : { pathLength: 1, opacity: 0.9 }
        }
        transition={{ duration: 0.55, ease: EASE_OUT }}
      />
      <motion.path
        d="M18 6v3.5c0 1.4-1.1 2.5-2.5 2.5H12"
        initial={{ pathLength: 1, opacity: 0.9 }}
        animate={
          active && !reduceMotion
            ? { pathLength: [0.2, 1], opacity: [0.45, 1] }
            : { pathLength: 1, opacity: 0.9 }
        }
        transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
      />
      <motion.circle
        cx="6"
        cy="5"
        r="1.9"
        animate={active && !reduceMotion ? { scale: [1, 1.22, 1] } : { scale: 1 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
        style={{ transformOrigin: '6px 5px' }}
      />
      <motion.circle
        cx="18"
        cy="5"
        r="1.9"
        animate={active && !reduceMotion ? { scale: [1, 1.22, 1] } : { scale: 1 }}
        transition={{ duration: 0.4, delay: 0.08, ease: EASE_OUT }}
        style={{ transformOrigin: '18px 5px' }}
      />
      <motion.circle
        cx="12"
        cy="19"
        r="2.1"
        fill="currentColor"
        animate={active && !reduceMotion ? { scale: [1, 1.28, 1] } : { scale: 1 }}
        transition={{ duration: 0.42, delay: 0.16, ease: EASE_OUT }}
        style={{ transformOrigin: '12px 19px' }}
      />
    </svg>
  );
}

function AnimatedSuccessDocIcon({ active, reduceMotion }) {
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-success shrink-0"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <motion.path
        d="M9 12.5h6"
        initial={{ pathLength: 1, opacity: 1 }}
        animate={
          active && !reduceMotion
            ? { pathLength: [0.15, 1], opacity: [0.45, 1] }
            : { pathLength: 1, opacity: 1 }
        }
        transition={{ duration: 0.36, ease: EASE_OUT }}
      />
      <motion.path
        d="M9 16.5h4"
        initial={{ pathLength: 1, opacity: 1 }}
        animate={
          active && !reduceMotion
            ? { pathLength: [0.15, 1], opacity: [0.45, 1] }
            : { pathLength: 1, opacity: 1 }
        }
        transition={{ duration: 0.36, delay: 0.08, ease: EASE_OUT }}
      />
    </svg>
  );
}

function SignalConnector({ active, delay = 0, reduceMotion, compact = false }) {
  return (
    <>
      <div
        className={`hidden md:flex items-center relative ${compact ? 'w-3.5 shrink-0' : 'w-6'} h-px bg-hairline-hover overflow-hidden`}
        aria-hidden="true"
      >
        {!reduceMotion && (
          <motion.span
            className="absolute inset-y-0 left-0 w-full bg-[linear-gradient(90deg,transparent,var(--brand-500),transparent)]"
            initial={{ x: '-100%', opacity: 0 }}
            animate={
              active
                ? { x: ['-100%', '100%'], opacity: [0, 1, 0] }
                : { x: '-100%', opacity: 0 }
            }
            transition={
              active
                ? { duration: 1.8, delay, repeat: Infinity, ease: EASE_AMBIENT }
                : { duration: DURATION.ui, ease: EASE_OUT }
            }
          />
        )}
      </div>

      <div
        className="flex md:hidden justify-center mx-auto relative w-px h-4 bg-hairline-hover overflow-hidden"
        aria-hidden="true"
      >
        {!reduceMotion && (
          <motion.span
            className="absolute inset-x-0 top-0 h-full bg-[linear-gradient(180deg,transparent,var(--brand-500),transparent)]"
            initial={{ y: '-100%', opacity: 0 }}
            animate={
              active
                ? { y: ['-100%', '100%'], opacity: [0, 1, 0] }
                : { y: '-100%', opacity: 0 }
            }
            transition={
              active
                ? { duration: 1.8, delay, repeat: Infinity, ease: EASE_AMBIENT }
                : { duration: DURATION.ui, ease: EASE_OUT }
            }
          />
        )}
      </div>
    </>
  );
}

function InputStageCard({ id, title, subtitle, isActive, onEnter, onLeave, reduceMotion }) {
  return (
    <motion.div
      onMouseEnter={() => onEnter(id)}
      onMouseLeave={onLeave}
      animate={{ y: isActive && !reduceMotion ? -1.5 : 0 }}
      transition={SMOOTH_SETTLE}
      className={`relative overflow-hidden flex items-center gap-2.5 px-3.5 py-3 rounded-xl glass-input transition-[border-color,box-shadow] duration-250 cursor-default ${
        isActive ? 'border-brand-border shadow-[0_6px_18px_-10px_var(--brand-glow)]' : ''
      }`}
    >
      {!reduceMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(108deg,transparent_20%,rgba(255,255,255,0.22)_50%,transparent_80%)] dark:bg-[linear-gradient(108deg,transparent_20%,rgba(96,165,250,0.22)_50%,transparent_80%)]"
          initial={{ x: '-120%', opacity: 0 }}
          animate={
            isActive
              ? { x: ['-120%', '120%'], opacity: [0, 0.5, 0] }
              : { x: '-120%', opacity: 0 }
          }
          transition={{ duration: 0.95, ease: EASE_OUT }}
        />
      )}
      <AnimatedInputImageIcon active={isActive} reduceMotion={reduceMotion} />
      <div className="min-w-0 relative z-10">
        <p className="text-[13px] font-medium text-ink truncate">{title}</p>
        <p className="text-[11.5px] text-ink-muted truncate">{subtitle}</p>
      </div>
    </motion.div>
  );
}

export default function HeroStagePreview() {
  const reduceMotion = useReducedMotion();
  const [isStripHovered, setIsStripHovered] = useState(false);
  const [activeStage, setActiveStage] = useState(null);
  const [rippleCount, setRippleCount] = useState(0);

  const isFlowActive = isStripHovered || Boolean(activeStage);
  const isPillFocused =
    activeStage === 'content' || activeStage === 'impact' || activeStage === 'jd-align';
  const isVerdictActive = isStripHovered || isPillFocused || activeStage === 'verdict';
  const isOutputActive = isStripHovered || isPillFocused || activeStage === 'output';
  const outputState = getOutputState(activeStage);

  const handleStripEnter = () => {
    setIsStripHovered(true);
    setRippleCount((c) => c + 1);
  };

  const handleStripLeave = () => {
    setIsStripHovered(false);
    setActiveStage(null);
  };

  const handleStageEnter = (stage) => {
    setActiveStage(stage);
    if (stage === 'verdict') {
      setRippleCount((c) => c + 1);
    }
  };

  const handleStageLeave = () => {
    setActiveStage(null);
  };

  return (
    <div
      onMouseEnter={handleStripEnter}
      onMouseLeave={handleStripLeave}
      className="glass-surface rounded-2xl overflow-hidden max-w-4xl mx-auto transition-[border-color,box-shadow] duration-200 hover:border-hairline-hover"
    >
      <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-[1fr_auto_1.28fr_auto_1.06fr] items-center gap-1 md:gap-4">
        <div className="flex flex-col gap-2.5">
          <InputStageCard
            id="resume"
            title="Your Resume"
            subtitle="Uploaded image"
            isActive={activeStage === 'resume' || (isStripHovered && !activeStage)}
            onEnter={handleStageEnter}
            onLeave={handleStageLeave}
            reduceMotion={reduceMotion}
          />
          <InputStageCard
            id="jd"
            title="Job Description"
            subtitle="Target role"
            isActive={activeStage === 'jd' || (isStripHovered && !activeStage)}
            onEnter={handleStageEnter}
            onLeave={handleStageLeave}
            reduceMotion={reduceMotion}
          />
        </div>

        <SignalConnector active={isFlowActive} delay={0} reduceMotion={reduceMotion} />

        <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-0">
          <div className="w-full md:flex-1 flex flex-col gap-1.5">
            {REVIEW_NODES.map((node) => {
              const isFocused = activeStage === node.id;
              const isSynthesized = activeStage === 'verdict';
              const isReceded = isPillFocused && !isFocused;
              const shouldCascade = isStripHovered && !isPillFocused && !isSynthesized;

              return (
                <motion.div
                  key={node.id}
                  onMouseEnter={() => handleStageEnter(node.id)}
                  onMouseLeave={handleStageLeave}
                  animate={{
                    x:
                      isFocused && !reduceMotion
                        ? 3
                        : isSynthesized && !reduceMotion
                        ? 2
                        : 0,
                    opacity: isReceded ? 0.6 : 1,
                  }}
                  transition={SMOOTH_SETTLE}
                  className={`relative overflow-hidden px-3 py-2 rounded-lg border text-[12px] font-medium whitespace-nowrap cursor-default transition-[background-color,border-color,color] duration-250 ${
                    isFocused || isSynthesized
                      ? 'bg-brand-soft border-brand-border text-ink'
                      : 'glass-input text-ink-secondary'
                  }`}
                >
                  {shouldCascade && !reduceMotion && (
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-lg bg-brand-soft border border-brand-border"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 0.9, 0] }}
                      transition={{
                        duration: 1.9,
                        delay: node.cascadeDelay,
                        repeat: Infinity,
                        ease: EASE_AMBIENT,
                      }}
                    />
                  )}
                  <span className="relative z-10">{node.label}</span>
                </motion.div>
              );
            })}
          </div>

          <SignalConnector active={isFlowActive} delay={0.35} reduceMotion={reduceMotion} compact />

          <div className="relative w-full md:w-auto shrink-0">
            {rippleCount > 0 && !reduceMotion && (
              <motion.span
                key={rippleCount}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-xl border border-brand-border"
                initial={{ scale: 0.96, opacity: 0.35 }}
                animate={{ scale: 1.06, opacity: 0 }}
                transition={{ duration: 0.65, ease: EASE_OUT }}
              />
            )}
            <motion.div
              onMouseEnter={() => handleStageEnter('verdict')}
              onMouseLeave={handleStageLeave}
              animate={{ y: isVerdictActive && !reduceMotion ? -2 : 0 }}
              transition={SMOOTH_SETTLE}
              className={`relative z-10 px-3.5 py-4 rounded-xl glass-elevated border flex flex-col items-center justify-center gap-1.5 text-center cursor-default transition-[border-color,box-shadow] duration-250 ${
                isVerdictActive
                  ? 'border-brand-border shadow-[0_8px_24px_-8px_var(--brand-glow)]'
                  : 'border-brand-border/65'
              }`}
            >
              <AnimatedVerdictMergeIcon active={isVerdictActive} reduceMotion={reduceMotion} />
              <span className="text-[12px] font-medium text-ink whitespace-nowrap">
                Final Verdict
              </span>
            </motion.div>
          </div>
        </div>

        <SignalConnector active={isFlowActive} delay={0.7} reduceMotion={reduceMotion} />

        <div
          onMouseEnter={() => handleStageEnter('output')}
          onMouseLeave={handleStageLeave}
          className={`px-4 py-4 rounded-xl glass-input flex flex-col gap-2.5 overflow-hidden transition-[border-color,box-shadow] duration-200 cursor-default ${
            isOutputActive ? 'border-brand-border/80' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink whitespace-nowrap">
              <AnimatedSuccessDocIcon active={isOutputActive} reduceMotion={reduceMotion} />
              Ready to review
            </span>
            <div className="relative h-4 min-w-[46px] flex items-center justify-end overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={outputState.score}
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: DURATION.micro, ease: EASE_OUT }}
                  className="font-mono text-xs font-medium tabular-nums text-success whitespace-nowrap"
                >
                  {outputState.score}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="relative h-1.5 w-full rounded-full bg-hairline overflow-hidden">
              <motion.div
                aria-hidden="true"
                className="h-full w-full origin-left rounded-full bg-ink-muted/20"
                animate={
                  isOutputActive && !reduceMotion
                    ? { scaleX: [1, 0.88, 1] }
                    : { scaleX: 1 }
                }
                transition={{ duration: 1.7, repeat: isOutputActive ? Infinity : 0, ease: EASE_AMBIENT }}
              />
              {!reduceMotion && (
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] dark:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)]"
                  initial={{ x: '-100%', opacity: 0 }}
                  animate={
                    isOutputActive
                      ? { x: ['-100%', '100%'], opacity: [0, 0.9, 0] }
                      : { x: '-100%', opacity: 0 }
                  }
                  transition={
                    isOutputActive
                      ? { duration: 1.6, repeat: Infinity, ease: EASE_AMBIENT }
                      : { duration: DURATION.micro, ease: EASE_OUT }
                  }
                />
              )}
            </div>

            <div className="relative h-1.5 w-4/5 rounded-full bg-hairline overflow-hidden">
              <motion.div
                aria-hidden="true"
                className="h-full w-full origin-left rounded-full bg-ink-muted/20"
                animate={
                  isOutputActive && !reduceMotion
                    ? { scaleX: [1, 0.8, 1] }
                    : { scaleX: 1 }
                }
                transition={{
                  duration: 1.7,
                  delay: 0.16,
                  repeat: isOutputActive ? Infinity : 0,
                  ease: EASE_AMBIENT,
                }}
              />
              {!reduceMotion && (
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] dark:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)]"
                  initial={{ x: '-100%', opacity: 0 }}
                  animate={
                    isOutputActive
                      ? { x: ['-100%', '100%'], opacity: [0, 0.9, 0] }
                      : { x: '-100%', opacity: 0 }
                  }
                  transition={
                    isOutputActive
                      ? { duration: 1.6, delay: 0.18, repeat: Infinity, ease: EASE_AMBIENT }
                      : { duration: DURATION.micro, ease: EASE_OUT }
                  }
                />
              )}
            </div>
          </div>

          <div className="relative h-4 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={outputState.subtitle}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: DURATION.micro, ease: EASE_OUT }}
                className="text-[11.5px] text-ink-muted whitespace-nowrap truncate"
              >
                {outputState.subtitle}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
