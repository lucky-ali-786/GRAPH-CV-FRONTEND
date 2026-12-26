import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { AlertTriangle, Sparkles, Check } from 'lucide-react';
import BentoCardShell from './BentoCardShell';
import { EASE_SILKY } from '../../lib/motion';

const BADGE_SPRING = { type: 'spring', stiffness: 360, damping: 24 };

function RoastStage({ active }) {
  const [phase, setPhase] = useState('idle');
  const timerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (!active) {
      setPhase('idle');
      return;
    }

    if (reduceMotion) {
      setPhase('rewritten');
      return;
    }

    setPhase('striking');
    timerRef.current = setTimeout(() => {
      setPhase('rewritten');
      timerRef.current = null;
    }, 320);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [active, reduceMotion]);

  const isStriking = phase === 'striking';
  const isRewritten = phase === 'rewritten';

  return (
    <div className="h-full w-full p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="h-6 flex items-center justify-between gap-2 shrink-0">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted truncate">
          EXPERIENCE · BULLET 02
        </span>

        <motion.span
          key={isRewritten ? 'impact' : 'weak'}
          initial={reduceMotion ? false : { opacity: 0.6, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={BADGE_SPRING}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-mono text-[10.5px] font-medium tabular-nums shrink-0 transition-[background-color,border-color,color] duration-200 ${
            isRewritten
              ? 'bg-success-soft border-success/35 text-success'
              : 'bg-warning-soft border-warning/30 text-warning'
          }`}
        >
          {isRewritten && <Check size={10} strokeWidth={2.4} aria-hidden="true" />}
          <span>{isRewritten ? '+34 Impact' : 'Weak'}</span>
        </motion.span>
      </div>

      <div
        className={`relative flex-1 rounded-xl border p-4 flex flex-col justify-center overflow-hidden transition-[border-color,background-color] duration-200 ${
          isRewritten
            ? 'glass-elevated border-brand-border/60'
            : 'bg-canvas/55 border-hairline'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {!isRewritten ? (
            <motion.div
              key="weak-bullet"
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: EASE_SILKY }}
              className="flex flex-col gap-3"
            >
              <div className="relative text-[13.5px] sm:text-[14px] leading-[1.55] font-normal text-ink">
                <span
                  className="inline-block relative transition-opacity duration-200"
                  style={{ opacity: isStriking ? 0.45 : 1 }}
                >
                  Worked on backend APIs and helped improve database speed.
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: isStriking ? 1 : 0 }}
                    transition={{ duration: 0.25, ease: EASE_SILKY }}
                    className="pointer-events-none absolute left-0 right-0 top-[52%] h-[1.5px] origin-left bg-danger/85 rounded-full"
                  />
                </span>
              </div>

              <div className="inline-flex items-start sm:items-center gap-1.5 self-start px-2.5 py-1 rounded-md bg-danger-soft border border-danger/25 text-[11px] font-medium text-danger max-w-full leading-[1.35]">
                <AlertTriangle size={11} strokeWidth={2} className="shrink-0 mt-[1px] sm:mt-0" aria-hidden="true" />
                <span>Roast: Generic verb. Zero numbers or scale.</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="strong-bullet"
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.24, ease: EASE_SILKY }}
              className="flex flex-col gap-3"
            >
              <p className="text-[13.5px] sm:text-[14px] leading-[1.6] font-normal text-ink">
                Cut p95 API latency by{' '}
                <span className="inline-block px-1.5 py-[1px] rounded bg-brand-soft border border-brand-border/60 font-mono text-[12px] font-medium text-brand tabular-nums">
                  42%
                </span>{' '}
                across{' '}
                <span className="inline-block px-1.5 py-[1px] rounded bg-brand-soft border border-brand-border/60 font-mono text-[12px] font-medium text-brand tabular-nums">
                  12 Express endpoints
                </span>{' '}
                using{' '}
                <span className="inline-block px-1.5 py-[1px] rounded bg-brand-soft border border-brand-border/60 font-mono text-[12px] font-medium text-brand">
                  Redis
                </span>{' '}
                read-through caching.
              </p>

              <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-md bg-success-soft border border-success/30 text-[11px] font-medium text-success">
                <Sparkles size={11} strokeWidth={2} className="shrink-0" aria-hidden="true" />
                <span>Recruiter-ready rewrite with quantified scale</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function DualImageTile() {
  return (
    <BentoCardShell
      className="lg:col-span-7"
      delay={0}
      title="Honest Roast, Stronger Bullets"
      description="Turn vague resume fluff into metric-backed impact statements recruiters actually stop to read."
      ariaLabel="Honest Roast, Stronger Bullets preview. Hover or tap to rewrite the resume bullet."
      stage={(active) => <RoastStage active={active} />}
    />
  );
}
