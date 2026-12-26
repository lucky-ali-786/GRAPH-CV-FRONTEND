import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import BentoCardShell from './BentoCardShell';
import { EASE_SILKY } from '../../lib/motion';

const AGENTS = [
  { id: 'ats', label: 'ATS Agent', status: '91%' },
  { id: 'impact', label: 'Impact Critic', status: '3 fixes' },
  { id: 'roast', label: 'Roast Agent', status: 'Done' },
];

const LEFT_PATHS = [
  'M 0 50 C 16 50, 14 16, 30 16',
  'M 0 50 C 15 50, 15 50, 30 50',
  'M 0 50 C 16 50, 14 84, 30 84',
];

const RIGHT_PATHS = [
  'M 0 16 C 16 16, 14 50, 30 50',
  'M 0 50 C 15 50, 15 50, 30 50',
  'M 0 84 C 16 84, 14 50, 30 50',
];

function MultiAgentStage({ active }) {
  const [step, setStep] = useState(0);
  const timersRef = useRef([]);
  const reduceMotion = useReducedMotion();

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();

    if (!active) {
      setStep(0);
      return;
    }

    if (reduceMotion) {
      setStep(3);
      return;
    }

    setStep(1);
    timersRef.current.push(setTimeout(() => setStep(2), 220));
    timersRef.current.push(setTimeout(() => setStep(3), 680));

    return clearTimers;
  }, [active, reduceMotion]);

  const parserLit = step >= 1;
  const agentsLit = step >= 2;
  const scorecardLit = step >= 3;

  return (
    <div className="h-full w-full p-3 sm:p-4 flex flex-col justify-between gap-2">
      <div className="h-5 flex items-center justify-between gap-2 shrink-0">
        <span className="font-mono text-[9.5px] sm:text-[10px] font-medium tracking-[0.04em] text-ink-muted truncate">
          PIPELINE · 3 PARALLEL AGENTS
        </span>
        <span
          className={`font-mono text-[9.5px] sm:text-[10px] font-medium tabular-nums shrink-0 transition-colors duration-200 ${
            scorecardLit ? 'text-success' : parserLit ? 'text-brand' : 'text-ink-muted'
          }`}
        >
          {scorecardLit ? 'Complete' : agentsLit ? 'Evaluating' : parserLit ? 'Parsing' : 'Standby'}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <div className="w-full grid grid-cols-[auto_1fr_auto_1fr_auto] items-center gap-0">
          <div
            className={`relative w-[68px] sm:w-[82px] h-[54px] rounded-lg border px-1.5 flex flex-col items-center justify-center text-center gap-1 transition-[border-color,background-color] duration-200 ${
              parserLit
                ? 'glass-elevated border-brand-border'
                : 'bg-canvas/55 border-hairline'
            }`}
          >
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              {parserLit && !reduceMotion && (
                <motion.span
                  initial={{ scale: 1, opacity: 0.7 }}
                  animate={{ scale: 2.3, opacity: 0 }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: EASE_SILKY }}
                  className="absolute inset-0 rounded-full bg-brand"
                />
              )}
              <span
                className={`relative h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                  parserLit ? 'bg-brand' : 'bg-ink-muted/45'
                }`}
              />
            </span>
            <span className="font-mono text-[8.5px] sm:text-[9.5px] font-medium text-ink whitespace-nowrap leading-none">
              PDF Parser
            </span>
            <span className="font-mono text-[8px] sm:text-[8.5px] text-ink-muted leading-none">
              {parserLit ? 'Parsed' : 'Idle'}
            </span>
          </div>

          <svg
            viewBox="0 0 30 100"
            preserveAspectRatio="none"
            className="w-full h-[116px] overflow-visible"
            aria-hidden="true"
          >
            {LEFT_PATHS.map((d, idx) => (
              <g key={d}>
                <path
                  d={d}
                  fill="none"
                  stroke="var(--border-glass-hover)"
                  strokeWidth="1.2"
                  vectorEffect="non-scaling-stroke"
                />
                <motion.path
                  d={d}
                  fill="none"
                  stroke="var(--brand-500)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: agentsLit ? 1 : 0,
                    opacity: agentsLit ? 1 : 0,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.36,
                    delay: reduceMotion ? 0 : idx * 0.055,
                    ease: EASE_SILKY,
                  }}
                />
              </g>
            ))}
          </svg>

          <div className="flex flex-col gap-1.5 w-[118px] sm:w-[148px] shrink-0">
            {AGENTS.map((agent, idx) => (
              <motion.div
                key={agent.id}
                animate={{
                  borderColor: agentsLit
                    ? 'var(--brand-border)'
                    : 'var(--border-glass)',
                }}
                transition={{
                  duration: 0.22,
                  delay: agentsLit && !reduceMotion ? idx * 0.07 : 0,
                  ease: EASE_SILKY,
                }}
                className={`h-[36px] rounded-lg border px-2 flex items-center justify-between gap-1.5 transition-[background-color] duration-200 ${
                  agentsLit ? 'glass-elevated' : 'bg-canvas/55'
                }`}
              >
                <span className="font-mono text-[8.5px] sm:text-[9.5px] font-medium text-ink whitespace-nowrap">
                  {agent.label}
                </span>
                <motion.span
                  initial={false}
                  animate={{
                    opacity: agentsLit ? 1 : 0.35,
                    scale: agentsLit ? 1 : 0.9,
                  }}
                  transition={{
                    duration: 0.2,
                    delay: agentsLit && !reduceMotion ? 0.08 + idx * 0.07 : 0,
                    ease: EASE_SILKY,
                  }}
                  className={`font-mono text-[8px] sm:text-[8.5px] tabular-nums whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    agentsLit ? 'text-brand' : 'text-ink-muted'
                  }`}
                >
                  {agentsLit ? agent.status : '—'}
                </motion.span>
              </motion.div>
            ))}
          </div>

          <svg
            viewBox="0 0 30 100"
            preserveAspectRatio="none"
            className="w-full h-[116px] overflow-visible"
            aria-hidden="true"
          >
            {RIGHT_PATHS.map((d, idx) => (
              <g key={d}>
                <path
                  d={d}
                  fill="none"
                  stroke="var(--border-glass-hover)"
                  strokeWidth="1.2"
                  vectorEffect="non-scaling-stroke"
                />
                <motion.path
                  d={d}
                  fill="none"
                  stroke="var(--status-success)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: scorecardLit ? 1 : 0,
                    opacity: scorecardLit ? 1 : 0,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.34,
                    delay: reduceMotion ? 0 : idx * 0.045,
                    ease: EASE_SILKY,
                  }}
                />
              </g>
            ))}
          </svg>

          <div
            className={`w-[74px] sm:w-[98px] h-[60px] rounded-lg border px-1.5 flex flex-col items-center justify-center text-center gap-1 transition-[border-color,background-color] duration-200 ${
              scorecardLit
                ? 'bg-success-soft border-success/45'
                : 'bg-canvas/55 border-hairline'
            }`}
          >
            <div className="flex items-center gap-1">
              {scorecardLit && (
                <Check size={9} strokeWidth={2.5} className="text-success shrink-0" aria-hidden="true" />
              )}
              <span className="font-mono text-[8.5px] sm:text-[9.5px] font-medium text-ink whitespace-nowrap">
                Scorecard
              </span>
            </div>
            <span
              className={`font-mono text-[7.5px] sm:text-[8.5px] tabular-nums whitespace-nowrap transition-colors duration-200 ${
                scorecardLit ? 'text-success font-medium' : 'text-ink-muted'
              }`}
            >
              {scorecardLit ? '86/100 · Ready' : 'Waiting'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ThreeNodeJudgeTile() {
  return (
    <BentoCardShell
      className="lg:col-span-5"
      delay={0.05}
      title="Multi-Agent Deep Audit"
      description="Specialized AI agents evaluate ATS parsing, bullet impact, and role fit in parallel instead of one shallow prompt."
      ariaLabel="Multi-Agent Deep Audit preview. Hover or tap to run the parallel agent graph."
      stage={(active) => <MultiAgentStage active={active} />}
    />
  );
}
