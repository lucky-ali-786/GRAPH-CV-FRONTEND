import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, AlertCircle } from 'lucide-react';
import BentoCardShell from './BentoCardShell';
import { EASE_SILKY } from '../../lib/motion';

const KEYWORD_CHIPS = [
  { label: 'Node.js', matched: true },
  { label: 'Docker', matched: true },
  { label: 'Redis', matched: true },
  { label: 'CI/CD', matched: false },
];

const BAR_SPRING = { type: 'spring', stiffness: 260, damping: 24 };

function AtsXrayStage({ active }) {
  const [scanned, setScanned] = useState(false);
  const [displayScore, setDisplayScore] = useState(64);
  const scanTimerRef = useRef(null);
  const rafRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (scanTimerRef.current) {
      clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (!active) {
      setScanned(false);
      setDisplayScore(64);
      return;
    }

    if (reduceMotion) {
      setScanned(true);
      setDisplayScore(88);
      return;
    }

    setScanned(true);

    const startVal = 64;
    const endVal = 88;
    const durationMs = 520;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(startVal + (endVal - startVal) * eased));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    scanTimerRef.current = setTimeout(() => {
      rafRef.current = requestAnimationFrame(tick);
      scanTimerRef.current = null;
    }, 120);

    return () => {
      if (scanTimerRef.current) {
        clearTimeout(scanTimerRef.current);
        scanTimerRef.current = null;
      }
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active, reduceMotion]);

  return (
    <div className="h-full w-full p-3.5 sm:p-4 grid grid-cols-[1.16fr_0.96fr] gap-3">
      <div className="relative h-full rounded-lg bg-canvas/60 border border-hairline p-2.5 sm:p-3 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-hairline">
          <span className="font-mono text-[9.5px] font-medium text-ink-muted truncate">
            RESUME · SKILLS
          </span>
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-200 ${
              scanned ? 'bg-brand' : 'bg-ink-muted/40'
            }`}
          />
        </div>

        <div className="flex-1 flex flex-col justify-center gap-2.5 py-1">
          <div className="flex flex-col gap-1">
            <span className="h-1.5 w-14 rounded-full bg-ink/75" />
            <p className="font-mono text-[9px] sm:text-[9.5px] leading-[1.4] text-ink-secondary whitespace-nowrap truncate">
              React · Node.js · MongoDB
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <span className="h-1.5 w-16 rounded-full bg-ink/55" />
            <p className="font-mono text-[9px] sm:text-[9.5px] leading-[1.4] text-ink-secondary whitespace-nowrap truncate">
              Docker · Redis · REST APIs
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <span className="h-1.5 w-11 rounded-full bg-ink/40" />
            <p className="font-mono text-[9px] sm:text-[9.5px] leading-[1.4] text-ink-muted whitespace-nowrap truncate">
              Express · JWT · Linux
            </p>
          </div>
        </div>

        <div className="h-1 w-full rounded-full bg-hairline overflow-hidden">
          <div className="h-full w-2/3 rounded-full bg-ink-muted/30" />
        </div>

        {active && !reduceMotion && (
          <motion.div
            key="scan-beam"
            aria-hidden="true"
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: 178, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.7, ease: EASE_SILKY }}
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, var(--brand-500) 50%, transparent 100%)',
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-px"
          />
        )}
      </div>

      <div className="h-full flex flex-col justify-between gap-2.5 py-0.5 min-w-0">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-1.5">
            <span className="font-mono text-[10px] font-medium text-ink-secondary truncate">
              SDE Intern Match
            </span>
            <span
              className={`font-mono text-[15px] font-semibold tabular-nums leading-none transition-colors duration-200 shrink-0 ${
                scanned ? 'text-success' : 'text-ink'
              }`}
            >
              {displayScore}%
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-hairline overflow-hidden">
            <motion.div
              initial={false}
              animate={{ scaleX: scanned ? 0.88 : 0.64 }}
              transition={reduceMotion ? { duration: 0 } : BAR_SPRING}
              className={`h-full w-full origin-left rounded-full transition-colors duration-200 ${
                scanned ? 'bg-brand' : 'bg-ink-muted/55'
              }`}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {KEYWORD_CHIPS.map((chip, idx) => {
            const isMatched = scanned && chip.matched;
            const isMissing = scanned && !chip.matched;
            const delay = reduceMotion ? 0 : (idx + 1) * 0.08;

            return (
              <motion.div
                key={chip.label}
                initial={false}
                animate={{
                  scale: scanned ? 1 : 0.985,
                  opacity: scanned ? 1 : 0.86,
                }}
                transition={{ duration: 0.22, delay, ease: EASE_SILKY }}
                className={`h-[26px] rounded-md border px-2 flex items-center justify-between gap-1.5 transition-[background-color,border-color,color] duration-200 ${
                  isMatched
                    ? 'bg-success-soft border-success/35 text-success'
                    : isMissing
                    ? 'bg-warning-soft border-warning/35 text-warning'
                    : 'bg-canvas/55 border-hairline text-ink-secondary'
                }`}
              >
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium truncate">
                  {isMatched && <Check size={10} strokeWidth={2.4} className="shrink-0" aria-hidden="true" />}
                  {isMissing && <AlertCircle size={10} strokeWidth={2.1} className="shrink-0" aria-hidden="true" />}
                  <span className="truncate">{chip.label}</span>
                </span>
                <span className="font-mono text-[9px] shrink-0">
                  {isMatched ? 'Matched' : isMissing ? 'Missing' : 'Pending'}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function LatexEditorTile() {
  return (
    <BentoCardShell
      className="lg:col-span-5"
      delay={0.08}
      title="ATS & Role-Match X-Ray"
      description="Spot missing job-description keywords and formatting traps before automated filters drop your CV."
      ariaLabel="ATS and Role-Match X-Ray preview. Hover or tap to scan keywords."
      stage={(active) => <AtsXrayStage active={active} />}
    />
  );
}
