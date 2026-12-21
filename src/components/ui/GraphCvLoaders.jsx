import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { EASE_SILKY, EASE_AMBIENT, DURATION } from '../../lib/motion';

const STAGES = [
  'Reviewing your resume...',
  'Comparing with job description...',
  'Preparing final suggestions...',
];

const REVIEW_STEPS = ['Content', 'Alignment', 'Impact'];

const EASE_FLOW = EASE_SILKY;

export function PipelineLoader({
  statusText = '',
  compact = false,
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion();
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (statusText || shouldReduceMotion) return;
    const id = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % STAGES.length);
    }, 1800);
    return () => clearInterval(id);
  }, [statusText, shouldReduceMotion]);

  const activeText = statusText || STAGES[stageIndex];

  return (
    <div
      className={`glass-surface rounded-2xl ${
        compact ? 'p-5' : 'p-7 sm:p-8'
      } flex flex-col items-center gap-5 w-full max-w-lg mx-auto ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="w-full grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-4">
        <div className="relative w-14 h-[72px] rounded-lg glass-input p-2 flex flex-col gap-1.5 overflow-hidden shrink-0">
          <div className="h-1.5 w-7 rounded-full bg-ink-secondary/45" />
          <div className="h-1 w-full rounded-full bg-ink-muted/35" />
          <div className="h-1 w-4/5 rounded-full bg-ink-muted/30" />
          <div className="h-px bg-hairline my-0.5" />
          <div className="h-1 w-full rounded-full bg-ink-muted/30" />
          <div className="h-1 w-3/5 rounded-full bg-ink-muted/25" />
          <div className="h-1 w-4/5 rounded-full bg-ink-muted/25" />

          {!shouldReduceMotion && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-y-0 w-px bg-brand"
              initial={{ x: -2, opacity: 0.85 }}
              animate={{ x: [0, 56, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: EASE_AMBIENT }}
            />
          )}
        </div>

        <div className="flex flex-col gap-2 min-w-0">
          {REVIEW_STEPS.map((label, idx) => (
            <div key={label} className="flex items-center gap-2">
              <div className="relative flex-1 h-7 rounded-lg glass-input px-2.5 flex items-center justify-between gap-2 overflow-hidden">
                <span className="text-[11px] font-medium text-ink-secondary whitespace-nowrap">
                  {label}
                </span>
                <motion.span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-brand shrink-0"
                  animate={
                    shouldReduceMotion
                      ? { opacity: 0.9 }
                      : { opacity: [0.22, 1, 0.22], scale: [0.85, 1.15, 0.85] }
                  }
                  transition={{
                    duration: 1.6,
                    delay: idx * 0.26,
                    repeat: Infinity,
                    ease: EASE_AMBIENT,
                  }}
                />
              </div>

              <div className="relative w-5 sm:w-7 h-px bg-hairline overflow-hidden shrink-0" aria-hidden="true">
                {!shouldReduceMotion && (
                  <motion.div
                    className="absolute inset-y-0 w-3 bg-brand"
                    initial={{ x: -12 }}
                    animate={{ x: 28 }}
                    transition={{
                      duration: 1.4,
                      delay: idx * 0.24,
                      repeat: Infinity,
                      ease: EASE_AMBIENT,
                    }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="relative w-16 h-16 rounded-xl border border-brand-border glass-elevated flex flex-col items-center justify-center gap-1 shrink-0">
          {!shouldReduceMotion && (
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-xl border border-brand-border"
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.16, opacity: 0 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: EASE_FLOW }}
            />
          )}
          <span className="w-2.5 h-2.5 rounded-full bg-brand" />
          <span className="text-[11px] font-medium text-ink leading-none">Verdict</span>
        </div>
      </div>

      <div className="h-5 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={activeText}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: DURATION.ui, ease: EASE_FLOW }}
            className="text-xs text-ink-secondary text-center"
          >
            {activeText}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function SheetLoader({ size = 16, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <motion.rect
        x="6.5"
        y="2.5"
        width="10"
        height="13"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.45"
        animate={
          shouldReduceMotion
            ? {}
            : { x: [0, -2.5, 0], y: [0, 1.5, 0], opacity: [0.45, 0.9, 0.45] }
        }
        transition={{ duration: 1.15, repeat: Infinity, ease: EASE_AMBIENT }}
      />
      <motion.g
        animate={
          shouldReduceMotion
            ? {}
            : { x: [0, 2.5, 0], y: [0, -1.5, 0] }
        }
        transition={{ duration: 1.15, repeat: Infinity, ease: EASE_AMBIENT }}
      >
        <rect
          x="3.5"
          y="4.5"
          width="10"
          height="13"
          rx="1.5"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <motion.line
          x1="6"
          x2="11"
          y1="9"
          y2="9"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          animate={shouldReduceMotion ? {} : { pathLength: [0.2, 1, 0.2] }}
          transition={{ duration: 1.15, repeat: Infinity, ease: EASE_AMBIENT }}
        />
        <line
          x1="6"
          x2="9.5"
          y1="12.5"
          y2="12.5"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
      </motion.g>
    </svg>
  );
}
