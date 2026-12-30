import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, AlertCircle, ChevronRight } from 'lucide-react';

const SKILL_CHIPS = ['Python', 'React', 'SQL', 'CI/CD'];

const ATS_CYCLE_LABELS = [
  'Matching Requirements',
  'Checking Experience',
  'Scoring Impact',
];

const LATEX_LINES = [
  { tokens: [{ t: '\\documentclass', c: 'text-[#3ECF8E]' }, { t: '{article}', c: 'text-[#A7F3D0]' }] },
  { tokens: [{ t: '\\section', c: 'text-[#3ECF8E]' }, { t: '{Experience}', c: 'text-[#EDEDED]' }] },
  { tokens: [{ t: '\\resumeItem', c: 'text-[#3ECF8E]' }, { t: '{Cut latency 38%}', c: 'text-[#8E9994]' }] },
  { tokens: [{ t: '\\textbf', c: 'text-[#3ECF8E]' }, { t: '{Skills}', c: 'text-[#A7F3D0]' }, { t: ': Python, SQL', c: 'text-[#8E9994]' }] },
];

const ROAST_TARGETS = [
  { id: 't1', x: 26, y: 20, label: 'Buzzword', tone: 'amber', lineY: 20 },
  { id: 't2', x: 64, y: 48, label: 'Too Vague', tone: 'rose', lineY: 48 },
  { id: 't3', x: 38, y: 76, label: 'Needs Metric', tone: 'emerald', lineY: 76 },
];

const TARGET_CHECK_SKILLS = ['System Design', 'SQL Tuning', 'CI/CD'];

function normalizeStepStatus(step) {
  const raw = String(step?.status || 'pending').toLowerCase();
  if (raw === 'done' || raw === 'completed' || raw === 'success') return 'done';
  if (raw === 'running' || raw === 'active' || raw === 'in_progress') return 'running';
  if (raw === 'error' || raw === 'failed') return 'error';
  return 'pending';
}

function formatTimer(ms) {
  const secs = Math.max(0, Number(ms) || 0) / 1000;
  return `${secs < 10 ? '0' : ''}${secs.toFixed(1)}s`;
}

function SkillExtractCompact({ prefersReduced }) {
  return (
    <div className="relative h-full w-full rounded-xl bg-[#070A09] border border-[#3ECF8E]/25 overflow-hidden flex items-center justify-center p-3">
      <div className="w-24 h-28 rounded-lg bg-[#111614] border border-white/[0.08] p-2.5 flex flex-col gap-1.5 relative overflow-hidden">
        <div className="h-1.5 w-12 rounded-full bg-[#EDEDED]/20" />
        <div className="h-1 w-16 rounded-full bg-[#5C6963]/50" />
        <div className="h-1 w-14 rounded-full bg-[#5C6963]/40" />
        <div className="mt-1.5 flex flex-col gap-1">
          <div className="h-1 w-full rounded-full bg-[#25302B]" />
          <div className="h-1 w-4/5 rounded-full bg-[#25302B]" />
        </div>
        <div className="mt-auto flex flex-wrap gap-1">
          <span className="h-2.5 w-6 rounded bg-[#3ECF8E]/20 border border-[#3ECF8E]/35" />
          <span className="h-2.5 w-8 rounded bg-[#3ECF8E]/20 border border-[#3ECF8E]/35" />
          <span className="h-2.5 w-5 rounded bg-[#3ECF8E]/20 border border-[#3ECF8E]/35" />
        </div>
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            animate={{ y: [-8, 108, -8] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-x-0 top-0 h-[2px] bg-[#3ECF8E] shadow-[0_0_16px_4px_rgba(62,207,142,0.35)]"
          />
        )}
      </div>
      <div className="absolute bottom-2 inset-x-2 flex items-center justify-center">
        <span className="px-2 py-0.5 rounded-md bg-[#111614]/95 border border-[#3ECF8E]/30 font-mono text-[9.5px] text-[#3ECF8E]">
          Scanning skills...
        </span>
      </div>
    </div>
  );
}

function SkillExtractScene({ prefersReduced }) {
  return (
    <div className="relative w-full max-w-xl mx-auto py-4 flex items-center justify-between gap-4 sm:gap-8">
      <div className="relative w-[132px] sm:w-[150px] h-[146px] rounded-xl bg-[#070A09] border border-white/[0.08] p-3.5 flex flex-col gap-2 overflow-hidden shrink-0">
        <div className="h-2 w-16 rounded-full bg-[#EDEDED]/25" />
        <div className="h-1.5 w-24 rounded-full bg-[#5C6963]/55" />
        <div className="h-px w-full bg-white/[0.06] my-0.5" />
        <div className="h-1.5 w-full rounded-full bg-[#25302B]" />
        <div className="h-1.5 w-5/6 rounded-full bg-[#25302B]" />
        <div className="h-1.5 w-3/4 rounded-full bg-[#25302B]" />
        <div className="mt-auto grid grid-cols-2 gap-1.5">
          {SKILL_CHIPS.map((chip) => (
            <span
              key={chip}
              className="px-1.5 py-0.5 rounded bg-[#18201D] border border-white/[0.07] font-mono text-[8.5px] text-[#8E9994] text-center truncate"
            >
              {chip}
            </span>
          ))}
        </div>

        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            animate={{ y: [-12, 136] }}
            transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-x-0 top-0"
          >
            <div className="h-5 -mb-5 bg-gradient-to-b from-transparent to-[#3ECF8E]/15" />
            <div className="h-[2px] bg-[#3ECF8E]" />
            <div className="h-4 bg-gradient-to-b from-[#3ECF8E]/12 to-transparent" />
          </motion.div>
        )}
      </div>

      <div className="relative flex-1 h-[120px] flex items-center justify-center">
        <svg viewBox="0 0 120 80" className="w-full h-full overflow-visible" aria-hidden="true">
          <path
            d="M 0 40 C 38 14, 82 14, 120 40"
            fill="none"
            stroke="rgba(62,207,142,0.22)"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          <path
            d="M 0 40 C 38 66, 82 66, 120 40"
            fill="none"
            stroke="rgba(62,207,142,0.16)"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
        </svg>

        {SKILL_CHIPS.map((chip, idx) => (
          <motion.span
            key={chip}
            initial={prefersReduced ? { opacity: 1, x: 0, y: (idx - 1.5) * 18 } : { opacity: 0, x: -56, y: 12, scale: 0.86 }}
            animate={
              prefersReduced
                ? { opacity: 1, x: 0, y: (idx - 1.5) * 18 }
                : {
                    opacity: [0, 1, 1, 0],
                    x: [-56, -12, 26, 58],
                    y: [16, idx % 2 === 0 ? -18 : 16, idx % 2 === 0 ? -10 : 10, 0],
                    scale: [0.85, 1, 1, 0.9],
                  }
            }
            transition={
              prefersReduced
                ? undefined
                : {
                    duration: 2.3,
                    repeat: Infinity,
                    delay: idx * 0.45,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
            className="absolute px-2 py-0.5 rounded-md bg-[#111614] border border-[#3ECF8E]/40 font-mono text-[10px] text-[#3ECF8E] whitespace-nowrap"
          >
            {chip}
          </motion.span>
        ))}
      </div>

      <div className="w-[132px] sm:w-[150px] rounded-xl bg-[#070A09] border border-[#3ECF8E]/25 p-3.5 flex flex-col gap-2 shrink-0">
        <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#3ECF8E]">
          Profile Skills
        </span>
        <div className="flex flex-col gap-1.5">
          {SKILL_CHIPS.map((chip, idx) => (
            <motion.div
              key={chip}
              animate={
                prefersReduced
                  ? { opacity: 1 }
                  : {
                      borderColor: [
                        'rgba(237,237,237,0.06)',
                        'rgba(62,207,142,0.4)',
                        'rgba(62,207,142,0.2)',
                      ],
                    }
              }
              transition={{ duration: 2.3, repeat: Infinity, delay: idx * 0.45 }}
              className="px-2 py-1 rounded-md bg-[#111614] border border-white/[0.08] flex items-center justify-between"
            >
              <span className="font-mono text-[10px] text-[#EDEDED]">{chip}</span>
              <Check size={10} strokeWidth={2.2} className="text-[#3ECF8E]" />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AtsEvaluationScene({ prefersReduced }) {
  const [labelIdx, setLabelIdx] = useState(0);

  useEffect(() => {
    if (prefersReduced) return undefined;
    const timer = setInterval(() => {
      setLabelIdx((prev) => (prev + 1) % ATS_CYCLE_LABELS.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [prefersReduced]);

  const rows = [
    { id: 'r1', matched: true, width: 'w-4/5' },
    { id: 'r2', matched: true, width: 'w-3/4' },
    { id: 'r3', matched: false, width: 'w-2/3' },
  ];

  return (
    <div className="relative w-full max-w-2xl mx-auto py-3 flex flex-col items-center gap-4">
      <div className="w-full flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex-1 max-w-[190px] rounded-xl bg-[#070A09] border border-white/[0.08] p-3 flex flex-col gap-2.5">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#8E9994]">
            Job Description
          </span>
          {rows.map((row) => (
            <div key={row.id} className="h-6 rounded-md bg-[#111614] border border-white/[0.06] px-2 flex items-center">
              <div className={`h-1.5 rounded-full bg-[#8E9994]/45 ${row.width}`} />
            </div>
          ))}
        </div>

        <div className="relative w-24 sm:w-36 h-[112px] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 120 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
            {[24, 50, 76].map((y, idx) => (
              <g key={y}>
                <line
                  x1="0"
                  y1={y}
                  x2="120"
                  y2={y}
                  stroke={idx === 2 ? 'rgba(245,158,11,0.22)' : 'rgba(62,207,142,0.2)'}
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />
                {!prefersReduced && (
                  <motion.circle
                    r="2.8"
                    cy={y}
                    fill={idx === 2 ? '#F59E0B' : '#3ECF8E'}
                    initial={{ cx: 0, opacity: 0 }}
                    animate={{ cx: [0, 120], opacity: [0, 1, 1, 0] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      delay: idx * 0.35,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                )}
              </g>
            ))}
          </svg>

          <div className="relative z-10 w-12 h-12 rounded-full bg-[#111614] border border-[#3ECF8E]/30 flex items-center justify-center">
            {!prefersReduced && (
              <motion.svg
                viewBox="0 0 44 44"
                className="w-11 h-11 absolute inset-0.5"
                animate={{ rotate: 360 }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
                aria-hidden="true"
              >
                <circle
                  cx="22"
                  cy="22"
                  r="19"
                  fill="none"
                  stroke="rgba(62,207,142,0.18)"
                  strokeWidth="2"
                />
                <circle
                  cx="22"
                  cy="22"
                  r="19"
                  fill="none"
                  stroke="#3ECF8E"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="34 90"
                />
              </motion.svg>
            )}
            <span className="font-mono text-[10px] font-medium text-[#3ECF8E] tabular-nums">ATS</span>
          </div>
        </div>

        <div className="flex-1 max-w-[190px] rounded-xl bg-[#070A09] border border-white/[0.08] p-3 flex flex-col gap-2.5">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#8E9994]">
            Your Resume
          </span>
          {rows.map((row, idx) => (
            <motion.div
              key={row.id}
              animate={
                prefersReduced
                  ? undefined
                  : row.matched
                  ? {
                      borderColor: [
                        'rgba(237,237,237,0.06)',
                        'rgba(62,207,142,0.45)',
                        'rgba(62,207,142,0.2)',
                      ],
                      backgroundColor: [
                        '#111614',
                        'rgba(62,207,142,0.08)',
                        '#111614',
                      ],
                    }
                  : {
                      borderColor: [
                        'rgba(237,237,237,0.06)',
                        'rgba(245,158,11,0.45)',
                        'rgba(245,158,11,0.18)',
                      ],
                    }
              }
              transition={{ duration: 1.8, repeat: Infinity, delay: idx * 0.35 + 0.55 }}
              className="h-6 rounded-md bg-[#111614] border border-white/[0.06] px-2 flex items-center justify-between gap-2"
            >
              <div
                className={`h-1.5 rounded-full ${row.width} ${
                  row.matched ? 'bg-[#3ECF8E]/65' : 'bg-[#F59E0B]/55'
                }`}
              />
              {row.matched ? (
                <Check size={10} strokeWidth={2.4} className="text-[#3ECF8E] shrink-0" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] shrink-0" />
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="h-5 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.span
            key={ATS_CYCLE_LABELS[labelIdx]}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            className="font-mono text-[11px] text-[#3ECF8E] tabular-nums"
          >
            {ATS_CYCLE_LABELS[labelIdx]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

function AtsEnhancementScene({ mode = 'normal', prefersReduced }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (prefersReduced) return undefined;
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % 3);
    }, 1500);
    return () => clearInterval(timer);
  }, [prefersReduced]);

  const bullets = [
    { id: 'b1', metric: '+38%' },
    { id: 'b2', metric: '2.4x' },
    { id: 'b3', metric: '-42ms' },
  ];

  const isJd = mode === 'jd-tailored';

  return (
    <div className="w-full max-w-2xl mx-auto py-3 flex flex-col sm:flex-row items-stretch justify-center gap-4">
      <div className="flex-1 rounded-xl bg-[#070A09] border border-white/[0.08] p-4 flex flex-col gap-2.5 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#8E9994]">
            Bullet Upgrades
          </span>
          <motion.span
            key={`pill-${step}`}
            initial={prefersReduced ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26 }}
            className="px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[9.5px] text-[#3ECF8E]"
          >
            Impact Upgraded
          </motion.span>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          {bullets.map((bullet, idx) => {
            const lit = prefersReduced || idx <= step;
            return (
              <div
                key={bullet.id}
                className="relative rounded-lg bg-[#111614] border border-white/[0.06] px-3 py-2.5 overflow-hidden flex items-center justify-between gap-3"
              >
                {!prefersReduced && idx === step && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: '-100%' }}
                    animate={{ x: '110%' }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#3ECF8E]/20 to-transparent"
                  />
                )}
                <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                  <div
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                      lit ? 'w-11/12 bg-[#EDEDED]/80' : 'w-2/3 bg-[#25302B]'
                    }`}
                  />
                  <div
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                      lit ? 'w-2/3 bg-[#8E9994]/50' : 'w-1/2 bg-[#25302B]'
                    }`}
                  />
                </div>
                <span
                  className={`font-mono text-[10.5px] font-semibold tabular-nums px-1.5 py-0.5 rounded transition-colors duration-300 shrink-0 ${
                    lit
                      ? 'bg-[#3ECF8E]/15 border border-[#3ECF8E]/35 text-[#3ECF8E]'
                      : 'bg-[#18201D] border border-white/[0.06] text-[#5C6963]'
                  }`}
                >
                  {bullet.metric}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {isJd && (
        <div className="sm:w-[190px] rounded-xl bg-[#070A09] border border-[#3ECF8E]/25 p-4 flex flex-col justify-between gap-3 shrink-0">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#3ECF8E]">
            Suggested Skills
          </span>
          <div className="flex flex-col gap-2">
            {TARGET_CHECK_SKILLS.map((skill, idx) => {
              const checked = prefersReduced || idx <= step;
              return (
                <div
                  key={skill}
                  className={`rounded-lg border px-2.5 py-1.5 flex items-center gap-2 transition-colors duration-250 ${
                    checked
                      ? 'bg-[#3ECF8E]/10 border-[#3ECF8E]/35'
                      : 'bg-[#111614] border-white/[0.07]'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded flex items-center justify-center border shrink-0 transition-colors duration-250 ${
                      checked
                        ? 'bg-[#3ECF8E] border-[#3ECF8E] text-[#06130E]'
                        : 'border-white/[0.2]'
                    }`}
                  >
                    {checked && <Check size={9} strokeWidth={3} />}
                  </span>
                  <span className="font-mono text-[10px] text-[#EDEDED] truncate">{skill}</span>
                </div>
              );
            })}
          </div>
          <span className="text-[10.5px] text-[#5C6963]">Edit in LaTeX Studio</span>
        </div>
      )}
    </div>
  );
}

function LatexConvertScene({ prefersReduced }) {
  const [visibleLines, setVisibleLines] = useState(prefersReduced ? LATEX_LINES.length : 1);

  useEffect(() => {
    if (prefersReduced) return undefined;
    const timer = setInterval(() => {
      setVisibleLines((prev) => (prev >= LATEX_LINES.length ? 1 : prev + 1));
    }, 900);
    return () => clearInterval(timer);
  }, [prefersReduced]);

  return (
    <div className="w-full max-w-2xl mx-auto py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="relative w-full sm:w-[164px] h-[142px] rounded-xl bg-[#070A09] border border-white/[0.08] p-3.5 flex flex-col gap-2 overflow-hidden shrink-0">
        <div className="h-2 w-16 rounded-full bg-[#EDEDED]/25" />
        <div className="h-1.5 w-24 rounded-full bg-[#5C6963]/50" />
        <div className="h-px bg-white/[0.06] my-0.5" />
        <div className="h-1.5 w-full rounded-full bg-[#25302B]" />
        <div className="h-1.5 w-5/6 rounded-full bg-[#25302B]" />
        <div className="h-1.5 w-4/5 rounded-full bg-[#25302B]" />
        <div className="h-1.5 w-full rounded-full bg-[#25302B]" />
        <div className="h-1.5 w-2/3 rounded-full bg-[#25302B]" />
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            animate={{ x: [-10, 160] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-[#3ECF8E]"
          >
            <div className="h-full w-6 -ml-6 bg-gradient-to-r from-transparent to-[#3ECF8E]/18" />
          </motion.div>
        )}
      </div>

      <div className="flex items-center gap-0.5 text-[#3ECF8E] shrink-0 rotate-90 sm:rotate-0">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={prefersReduced ? { opacity: 0.7 } : { opacity: [0.2, 1, 0.2] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          >
            <ChevronRight size={16} strokeWidth={1.9} />
          </motion.span>
        ))}
      </div>

      <div className="flex-1 w-full rounded-xl bg-[#070A09] border border-[#3ECF8E]/25 overflow-hidden">
        <div className="px-3 py-2 border-b border-white/[0.06] bg-[#0D1210] flex items-center justify-between">
          <span className="font-mono text-[10px] text-[#8E9994]">LaTeX Source</span>
          <span className="font-mono text-[9.5px] text-[#3ECF8E]">Converting</span>
        </div>
        <div className="p-3.5 font-mono text-[11px] leading-[1.9] min-h-[112px] flex flex-col">
          {LATEX_LINES.slice(0, visibleLines).map((line, idx) => (
            <motion.div
              key={idx}
              initial={prefersReduced ? false : { opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.24 }}
              className="whitespace-nowrap overflow-hidden text-ellipsis"
            >
              <span className="text-[#4C5953] mr-2.5 tabular-nums">{idx + 1}</span>
              {line.tokens.map((tok, ti) => (
                <span key={ti} className={tok.c}>
                  {tok.t}
                </span>
              ))}
              {idx === visibleLines - 1 && !prefersReduced && (
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  className="inline-block w-1.5 h-3.5 bg-[#3ECF8E] align-middle ml-1 rounded-[1px]"
                />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RoastScene({ prefersReduced }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (prefersReduced) return undefined;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % ROAST_TARGETS.length);
    }, 1700);
    return () => clearInterval(timer);
  }, [prefersReduced]);

  const target = ROAST_TARGETS[idx];

  const badgeTone =
    target.tone === 'rose'
      ? 'bg-[#F43F5E]/15 border-[#F43F5E]/35 text-[#F43F5E]'
      : target.tone === 'amber'
      ? 'bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#F59E0B]'
      : 'bg-[#3ECF8E]/15 border-[#3ECF8E]/35 text-[#3ECF8E]';

  return (
    <div className="relative w-full max-w-md mx-auto py-4 flex items-center justify-center">
      <div className="relative w-[220px] sm:w-[250px] h-[148px] rounded-xl bg-[#070A09] border border-white/[0.08] p-4 flex flex-col justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="h-2 w-24 rounded-full bg-[#EDEDED]/25" />
          <div className="h-1.5 w-32 rounded-full bg-[#5C6963]/50" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="h-2 w-4/5 rounded-full bg-[#25302B]" />
          <div className="h-2 w-full rounded-full bg-[#25302B]" />
          <div className="h-2 w-3/4 rounded-full bg-[#25302B]" />
        </div>
        <div className="h-1.5 w-2/3 rounded-full bg-[#25302B]" />

        <motion.div
          aria-hidden="true"
          animate={{ left: `${target.x}%`, top: `${target.y}%` }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 260, damping: 24 }
          }
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        >
          <div className="w-11 h-11 rounded-full border-[1.5px] border-[#3ECF8E] bg-[#3ECF8E]/[0.06] flex items-center justify-center relative">
            <span className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-2 bg-[#3ECF8E]" />
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-2 bg-[#3ECF8E]" />
            <span className="absolute left-0 top-1/2 -translate-y-1/2 h-px w-2 bg-[#3ECF8E]" />
            <span className="absolute right-0 top-1/2 -translate-y-1/2 h-px w-2 bg-[#3ECF8E]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.span
            key={target.id}
            initial={prefersReduced ? false : { opacity: 0, x: -6, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 4, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            style={{ top: `${target.lineY}%` }}
            className={`absolute -right-2 sm:-right-16 -translate-y-1/2 px-2.5 py-1 rounded-md border font-mono text-[10px] font-medium whitespace-nowrap ${badgeTone}`}
          >
            {target.label}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

const DEFAULT_META = {
  'skill-extract': {
    title: 'Extracting Skills',
    subtitle: 'Scanning your resume and pulling skills into your profile.',
  },
  'ats-evaluation': {
    title: 'Evaluating ATS Match',
    subtitle: 'Comparing your resume against the job description line by line.',
  },
  'ats-enhancement': {
    title: 'Sharpening Resume Impact',
    subtitle: 'Upgrading weak bullets into high-impact quantified statements.',
  },
  'latex-convert': {
    title: 'Converting to LaTeX',
    subtitle: 'Converting your resume layout into clean, editable LaTeX source.',
  },
  roast: {
    title: 'Inspecting Resume Draft',
    subtitle: 'Hunting down buzzwords, clichés, and fluff.',
  },
};

export default function ResumeProcessingStage({
  variant = 'ats-evaluation',
  mode = 'normal',
  compact = false,
  title,
  subtitle,
  nodeProgress = [],
  steps,
  defaultSteps = [],
  status = 'WAITING',
  elapsedMs = 0,
  bannerText = null,
  children,
}) {
  const prefersReduced = useReducedMotion();

  if (variant === 'skill-extract' && compact) {
    return <SkillExtractCompact prefersReduced={prefersReduced} />;
  }

  const rawSteps = Array.isArray(steps) && steps.length > 0 ? steps : nodeProgress;
  const resolvedSteps =
    Array.isArray(rawSteps) && rawSteps.length > 0
      ? rawSteps
      : defaultSteps.map((label, idx) => ({
          id: `default-${idx}`,
          label,
          status:
            status === 'COMPLETED'
              ? 'done'
              : (status === 'ACTIVE' || status === 'WAITING') && idx === 0
              ? 'running'
              : 'pending',
        }));

  const meta = DEFAULT_META[variant] || DEFAULT_META['ats-evaluation'];
  const isComplete = status === 'COMPLETED';
  const isFailed = status === 'FAILED';

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-[#111614] border border-[#3ECF8E]/20 rounded-xl p-5 sm:p-6 overflow-hidden shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-3.5">
          <div className="flex flex-col gap-0.5 min-w-0">
            <h3 className="text-sm font-semibold text-[#EDEDED] truncate">
              {title || meta.title}
            </h3>
            <p className="text-xs text-[#8E9994]">{subtitle || meta.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isComplete ? (
              <span className="px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10px] font-medium text-[#3ECF8E] uppercase">
                Done
              </span>
            ) : isFailed ? (
              <span className="px-2 py-0.5 rounded-md bg-[#F43F5E]/15 border border-[#F43F5E]/30 font-mono text-[10px] font-medium text-[#F43F5E] uppercase">
                Failed
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10px] font-medium text-[#3ECF8E]">
                In Progress
              </span>
            )}
            <span className="font-mono text-xs tabular-nums text-[#8E9994] min-w-[44px] text-right">
              {formatTimer(elapsedMs)}
            </span>
          </div>
        </div>

        {bannerText && (
          <div className="rounded-lg bg-[#070A09] border border-white/[0.06] px-3.5 py-2 text-xs text-[#8E9994]">
            {bannerText}
          </div>
        )}

        <div className="min-h-[168px] flex items-center justify-center rounded-xl bg-[#0A0D0C]/55 border border-white/[0.05] px-3 sm:px-5 overflow-hidden">
          {variant === 'skill-extract' && <SkillExtractScene prefersReduced={prefersReduced} />}
          {variant === 'ats-evaluation' && <AtsEvaluationScene prefersReduced={prefersReduced} />}
          {variant === 'ats-enhancement' && (
            <AtsEnhancementScene mode={mode} prefersReduced={prefersReduced} />
          )}
          {variant === 'latex-convert' && <LatexConvertScene prefersReduced={prefersReduced} />}
          {variant === 'roast' && <RoastScene prefersReduced={prefersReduced} />}
        </div>

        {resolvedSteps.length > 0 && (
          <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
            {resolvedSteps.map((step, idx) => {
              const st = normalizeStepStatus(step);
              const label = step.label || step.name || step.node || `Step ${idx + 1}`;
              return (
                <div
                  key={step.id || step.node || label}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors duration-200 ${
                    st === 'done'
                      ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
                      : st === 'running'
                      ? 'bg-[#18201D] border-[#3ECF8E]/45 text-[#EDEDED]'
                      : st === 'error'
                      ? 'bg-[#F43F5E]/12 border-[#F43F5E]/30 text-[#F43F5E]'
                      : 'bg-[#070A09] border-white/[0.07] text-[#5C6963]'
                  }`}
                >
                  <span className="relative flex h-4 w-4 items-center justify-center shrink-0">
                    {st === 'done' && <Check size={11} strokeWidth={2.5} className="text-[#3ECF8E]" />}
                    {st === 'running' && (
                      <>
                        {!prefersReduced && (
                          <motion.span
                            animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
                            transition={{ duration: 1.25, repeat: Infinity, ease: 'easeOut' }}
                            className="absolute inset-0 rounded-full border border-[#3ECF8E]"
                          />
                        )}
                        <span className="h-2 w-2 rounded-full bg-[#3ECF8E]" />
                      </>
                    )}
                    {st === 'error' && <AlertCircle size={12} strokeWidth={2} className="text-[#F43F5E]" />}
                    {st === 'pending' && <span className="h-1.5 w-1.5 rounded-full bg-[#4C5953]" />}
                  </span>
                  <span className="whitespace-nowrap">{label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {children}
    </div>
  );
}
