import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

const GAUGE_RADIUS = 16;
const GAUGE_CIRC = 2 * Math.PI * GAUGE_RADIUS;
const TARGET_SCORE = 84;

const RESUME_SKILLS = [
  'TypeScript',
  'Node.js',
  'React.js',
  'PostgreSQL',
  'Docker',
  'REST APIs',
];

const MISSING_SKILLS = ['Kubernetes', 'Terraform', 'AWS'];

export default function AnnotatedResumeStage({ phase, prefersReduced }) {
  const showResults = phase === 4;
  const isScanning = phase === 3;
  const [displayScore, setDisplayScore] = useState(prefersReduced ? TARGET_SCORE : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayScore(TARGET_SCORE);
      return undefined;
    }
    if (!showResults) {
      setDisplayScore(0);
      return undefined;
    }

    let current = 0;
    const timer = setInterval(() => {
      current += 4;
      if (current >= TARGET_SCORE) {
        setDisplayScore(TARGET_SCORE);
        clearInterval(timer);
      } else {
        setDisplayScore(current);
      }
    }, 24);

    return () => clearInterval(timer);
  }, [showResults, prefersReduced]);

  const dashOffset = showResults
    ? GAUGE_CIRC * (1 - displayScore / 100)
    : GAUGE_CIRC;

  return (
    <div className="bg-[#111614] border border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] rounded-xl h-full w-full p-4 relative overflow-hidden flex flex-col justify-between cursor-default select-none">
      {isScanning && !prefersReduced && (
        <motion.div
          aria-hidden="true"
          initial={{ y: '-20%', opacity: 0 }}
          animate={{ y: '440%', opacity: [0, 0.9, 0] }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[#3ECF8E]/18 to-transparent border-b border-[#3ECF8E]/45 z-20"
        />
      )}

      <div className="relative z-10 flex items-center justify-between gap-3 pb-3 border-b border-white/[0.06] shrink-0">
        <div className="min-w-0">
          <p className="font-sans text-sm font-semibold tracking-[-0.02em] text-[#EDEDED] truncate">
            Alex Rivera
          </p>
          <p className="font-sans text-[11px] text-[#8E9994] truncate mt-0.5">
            Backend Software Engineer · B.Tech CSE
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`inline-flex items-center gap-2 px-2 py-1 rounded-[5px] border transition-colors duration-300 ${
              showResults
                ? 'text-[#3ECF8E] border-[#3ECF8E]/40 bg-[#3ECF8E]/10'
                : 'text-[#5C6963] border-white/[0.08] bg-[#070A09]'
            }`}
          >
            <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-8 h-8 -rotate-90" aria-hidden="true">
                <circle
                  cx="20"
                  cy="20"
                  r={GAUGE_RADIUS}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="3"
                />
                <motion.circle
                  cx="20"
                  cy="20"
                  r={GAUGE_RADIUS}
                  fill="none"
                  stroke={showResults ? '#3ECF8E' : 'rgba(255,255,255,0.12)'}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={GAUGE_CIRC}
                  initial={false}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-mono text-[9.5px] font-semibold tabular-nums">
                {showResults ? displayScore : '--'}
              </span>
            </div>
            <div className="flex flex-col leading-none pr-1">
              <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-[#5C6963]">
                ATS
              </span>
              <span className="font-mono text-[10.5px] font-semibold tabular-nums mt-0.5">
                {showResults ? `${displayScore} / 100` : '-- / 100'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex-1 flex flex-col justify-between gap-3 py-3 min-h-0">
        <div>
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-1 mb-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5C6963]">
              TECHNICAL SKILLS
            </span>
            <span className="font-mono text-[9px] text-[#5C6963]">
              {showResults ? (
                <span className="text-[#3ECF8E]">6 matched</span>
              ) : isScanning ? (
                <span className="text-[#3ECF8E]">Scanning...</span>
              ) : (
                'Waiting for analysis...'
              )}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {RESUME_SKILLS.map((skill) => (
              <span
                key={skill}
                className={`px-2 py-0.5 rounded-[5px] border font-mono text-[10.5px] inline-flex items-center gap-1 transition-colors duration-300 ${
                  showResults
                    ? 'bg-[#3ECF8E]/10 border-[#3ECF8E]/35 text-[#3ECF8E]'
                    : 'bg-[#0A0D0C] border-white/[0.08] text-[#8E9994]'
                }`}
              >
                {showResults && <Check size={9.5} strokeWidth={2.4} />}
                <span>{skill}</span>
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5C6963] border-b border-white/[0.06] pb-1 mb-1.5">
            EXPERIENCE
          </div>
          <ul className="flex flex-col gap-2 font-sans text-[11.5px] leading-[1.45] text-[#EDEDED]">
            <li className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className={`mt-1.5 w-1 h-1 rounded-full shrink-0 transition-colors duration-300 ${
                  showResults ? 'bg-[#3ECF8E]' : 'bg-[#5C6963]'
                }`}
              />
              <span>
                Engineered{' '}
                <span
                  className={`px-1 rounded transition-colors duration-300 ${
                    showResults
                      ? 'bg-[#3ECF8E]/15 text-[#3ECF8E] font-medium'
                      : 'text-[#EDEDED]'
                  }`}
                >
                  Node.js
                </span>{' '}
                microservices and{' '}
                <span
                  className={`px-1 rounded transition-colors duration-300 ${
                    showResults
                      ? 'bg-[#3ECF8E]/15 text-[#3ECF8E] font-medium'
                      : 'text-[#EDEDED]'
                  }`}
                >
                  PostgreSQL
                </span>{' '}
                indexes, cutting p95 latency by 58%.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className={`mt-1.5 w-1 h-1 rounded-full shrink-0 transition-colors duration-300 ${
                  showResults ? 'bg-[#3ECF8E]' : 'bg-[#5C6963]'
                }`}
              />
              <span>
                Containerized{' '}
                <span
                  className={`px-1 rounded transition-colors duration-300 ${
                    showResults
                      ? 'bg-[#3ECF8E]/15 text-[#3ECF8E] font-medium'
                      : 'text-[#EDEDED]'
                  }`}
                >
                  TypeScript
                </span>{' '}
                APIs with{' '}
                <span
                  className={`px-1 rounded transition-colors duration-300 ${
                    showResults
                      ? 'bg-[#3ECF8E]/15 text-[#3ECF8E] font-medium'
                      : 'text-[#EDEDED]'
                  }`}
                >
                  Docker
                </span>{' '}
                supporting 50k+ daily requests.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative z-10 shrink-0 rounded-lg bg-[#F43F5E]/[0.07] border border-[#F43F5E]/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#F43F5E]">
          MISSING FROM RESUME
        </span>

        <div className="flex flex-wrap items-center gap-1.5 min-h-[22px]">
          <AnimatePresence mode="wait" initial={false}>
            {showResults ? (
              <motion.div
                key="missing-active"
                initial={prefersReduced ? false : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-1.5"
              >
                {MISSING_SKILLS.map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 rounded-[5px] bg-[#F43F5E]/10 border border-[#F43F5E]/35 text-[#F43F5E] font-mono text-[10px] inline-flex items-center gap-1"
                  >
                    <X size={9} strokeWidth={2.4} />
                    <span>{skill}</span>
                  </span>
                ))}
              </motion.div>
            ) : (
              <motion.span
                key="missing-idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="font-mono text-[9.5px] text-[#5C6963]"
              >
                {isScanning ? 'Detecting gaps...' : 'Pending scan'}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
