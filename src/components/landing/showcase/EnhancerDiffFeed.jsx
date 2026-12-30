import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const DIFF_SLOTS = [
  {
    id: 'slot-1',
    step: 1,
    original: 'Built backend APIs for user data.',
    segments: [
      { text: 'Engineered ', highlight: false },
      { text: 'Node.js', highlight: true },
      { text: ' REST APIs with ', highlight: false },
      { text: 'PostgreSQL', highlight: true },
      { text: ' indexing, cutting p95 latency by ', highlight: false },
      { text: '62%', highlight: true },
      { text: '.', highlight: false },
    ],
    tags: ['+Quantified', '+JD Keyword'],
  },
  {
    id: 'slot-2',
    step: 2,
    original: 'Helped deploy services and fix bugs.',
    segments: [
      { text: 'Containerized ', highlight: false },
      { text: 'TypeScript', highlight: true },
      { text: ' services with ', highlight: false },
      { text: 'Docker', highlight: true },
      { text: ' CI/CD, reducing recovery time by ', highlight: false },
      { text: '45%', highlight: true },
      { text: '.', highlight: false },
    ],
    tags: ['+Ownership', '+Metric'],
  },
];

export default function EnhancerDiffFeed({ upgradedCount, prefersReduced }) {
  const impactLabel =
    upgradedCount === 0
      ? '--'
      : upgradedCount === 1
        ? '+17% Impact'
        : '+34% Impact';

  return (
    <div className="bg-[#111614] border border-white/[0.08] rounded-xl h-full w-full p-3.5 sm:p-4 relative overflow-hidden shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] flex flex-col justify-between cursor-default select-none">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.07] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              upgradedCount > 0 ? 'bg-[#3ECF8E]' : 'bg-[#5C6963]'
            } ${upgradedCount > 0 && !prefersReduced ? 'animate-pulse' : ''}`}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E9994] truncate">
            ENHANCED OUTPUT
          </span>
        </div>

        <span className="font-mono text-[11px] tracking-[0.03em] tabular-nums px-2 py-0.5 rounded-[4px] bg-white/[0.025] border border-white/[0.08] text-[#3ECF8E] shrink-0">
          {upgradedCount} / 2 upgraded
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-between gap-2.5 mt-2.5 min-h-0">
        {DIFF_SLOTS.map((slot) => {
          const isUpgraded = upgradedCount >= slot.step;
          const isLatest = upgradedCount === slot.step;

          return (
            <div
              key={slot.id}
              className={`h-[104px] sm:h-[112px] rounded-lg border p-3 flex flex-col justify-between overflow-hidden transition-[border-color,background-color,box-shadow] duration-300 ${
                isUpgraded
                  ? isLatest
                    ? 'border-[#3ECF8E]/55 bg-[#0D1311] shadow-[0_0_20px_-8px_rgba(62,207,142,0.4)]'
                    : 'border-[#3ECF8E]/30 bg-[#0A0D0C]'
                  : 'bg-[#0A0D0C]/70 border-white/[0.07]'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {!isUpgraded ? (
                  <motion.div
                    key={`${slot.id}-wait`}
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="h-full flex flex-col justify-between"
                  >
                    <p className="font-sans text-[12px] text-[#8E9994] leading-snug">
                      {slot.original}
                    </p>
                    <span className="font-mono text-[10px] text-[#5C6963]">
                      Waiting for rewrite...
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`${slot.id}-done`}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={
                      prefersReduced
                        ? { duration: 0.1 }
                        : { type: 'spring', stiffness: 400, damping: 28 }
                    }
                    className="h-full flex flex-col justify-between gap-1"
                  >
                    <p className="font-sans text-[10.5px] text-[#5C6963] line-through truncate">
                      {slot.original}
                    </p>
                    <p className="font-sans text-xs text-[#EDEDED] leading-snug">
                      {slot.segments.map((seg, i) =>
                        seg.highlight ? (
                          <strong key={i} className="font-medium text-[#3ECF8E]">
                            {seg.text}
                          </strong>
                        ) : (
                          <span key={i}>{seg.text}</span>
                        )
                      )}
                    </p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {slot.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-[2px] rounded-[5px] bg-[#3ECF8E]/10 border border-[#3ECF8E]/30 font-mono text-[9.5px] leading-none text-[#3ECF8E]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="pt-2.5 mt-2.5 border-t border-white/[0.06] flex items-center justify-between font-mono text-[10px] shrink-0">
        <span className="text-[#5C6963]">ATS Signal Lift</span>
        <span
          className={`tabular-nums transition-colors duration-200 ${
            upgradedCount > 0 ? 'text-[#3ECF8E] font-medium' : 'text-[#8E9994]'
          }`}
        >
          {impactLabel}
        </span>
      </div>
    </div>
  );
}
