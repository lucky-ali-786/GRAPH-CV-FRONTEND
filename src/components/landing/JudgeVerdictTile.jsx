import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Lightbulb } from 'lucide-react';
import BentoCardShell from './BentoCardShell';
import { EASE_SILKY } from '../../lib/motion';

const METRIC_ROWS = [
  { label: 'ATS Readability', target: 92, base: 58, tone: 'brand' },
  { label: 'Project Depth', target: 86, base: 52, tone: 'brand' },
  { label: 'Quantified Impact', target: 68, base: 44, tone: 'warning', flagged: true },
  { label: 'Conciseness', target: 89, base: 56, tone: 'brand' },
];

const BAR_SPRING = { type: 'spring', stiffness: 250, damping: 24 };

function ScorecardStage({ active }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="h-full w-full p-4 flex flex-col justify-between gap-2">
      <div className="flex flex-col gap-1.5 flex-1 justify-center">
        {METRIC_ROWS.map((row, idx) => {
          const fillScale = active ? row.target / 100 : row.base / 100;
          const delay = active && !reduceMotion ? idx * 0.06 : 0;
          const isWarning = row.tone === 'warning';

          return (
            <div
              key={row.label}
              className={`h-[30px] rounded-lg border px-2.5 grid grid-cols-[124px_1fr_36px] sm:grid-cols-[142px_1fr_40px] items-center gap-3 transition-[border-color,background-color] duration-200 ${
                active && row.flagged
                  ? 'bg-warning-soft border-warning/40'
                  : 'border-transparent bg-transparent'
              }`}
            >
              <span
                className={`font-mono text-[10.5px] font-medium truncate transition-colors duration-200 ${
                  active && row.flagged ? 'text-warning' : 'text-ink-secondary'
                }`}
              >
                {row.label}
              </span>

              <div className="h-1.5 w-full rounded-full bg-hairline overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ scaleX: fillScale }}
                  transition={reduceMotion ? { duration: 0 } : { ...BAR_SPRING, delay }}
                  className={`h-full w-full origin-left rounded-full transition-colors duration-200 ${
                    active
                      ? isWarning
                        ? 'bg-warning'
                        : 'bg-brand'
                      : 'bg-ink-muted/45'
                  }`}
                />
              </div>

              <span
                className={`font-mono text-[11px] font-medium tabular-nums text-right transition-colors duration-200 ${
                  active && row.flagged
                    ? 'text-warning'
                    : active
                    ? 'text-ink'
                    : 'text-ink-muted'
                }`}
              >
                {row.target}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="h-[34px] shrink-0 flex items-center">
        <motion.div
          initial={false}
          animate={{
            opacity: active ? 1 : 0,
            y: active ? 0 : 4,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.24,
            delay: active && !reduceMotion ? 0.14 : 0,
            ease: EASE_SILKY,
          }}
          aria-hidden={!active}
          className="w-full h-full rounded-lg bg-warning-soft border border-warning/30 px-3 flex items-center gap-2 overflow-hidden"
        >
          <Lightbulb size={12} strokeWidth={2} className="text-warning shrink-0" aria-hidden="true" />
          <span className="font-mono text-[10px] sm:text-[10.5px] font-medium text-ink truncate">
            Tip: Add latency, user count, or scale to 2 project bullets
          </span>
        </motion.div>
      </div>
    </div>
  );
}

export default function JudgeVerdictTile() {
  return (
    <BentoCardShell
      className="lg:col-span-7"
      delay={0.1}
      title="Actionable Score Breakdown"
      description="See exactly why your resume loses callbacks across readability, impact, clarity, and project depth."
      ariaLabel="Actionable Score Breakdown preview. Hover or tap to highlight dimension scores and top fix."
      stage={(active) => <ScorecardStage active={active} />}
    />
  );
}
