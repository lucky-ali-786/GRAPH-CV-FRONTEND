import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Flame } from 'lucide-react';

const ROAST_CRITIQUES = [
  {
    step: 1,
    label: 'CLICHÉ FLUFF',
    tone: 'rose',
    burn: 'Every applicant claims to be a hardworking team player.',
    fix: 'Fix -> Cut summary; lead with shipped systems & scale.',
  },
  {
    step: 2,
    label: 'ZERO METRICS',
    tone: 'amber',
    burn: "'Responsible for' reads like a chore list, not ownership.",
    fix: 'Fix -> Start with action verb + user or latency impact.',
  },
  {
    step: 3,
    label: 'FILLER SKILLS',
    tone: 'rose',
    burn: 'Listing MS Word on a dev resume wastes prime space.',
    fix: 'Fix -> Replace with core frameworks, DBs & dev tools.',
  },
];

export default function RoasterCritiqueFeed({ flaggedCount, prefersReduced }) {
  return (
    <div className="bg-[#111614] border border-white/[0.08] rounded-xl h-full w-full p-3.5 sm:p-4 relative overflow-hidden shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] flex flex-col justify-between cursor-default select-none">
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/[0.07] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-1.5 h-1.5 rounded-full bg-[#F43F5E] shrink-0 ${
              prefersReduced ? '' : 'animate-pulse'
            }`}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E9994] truncate">
            ROAST VERDICT &amp; FIXES
          </span>
        </div>

        <span
          className={`font-mono text-[11px] tracking-[0.03em] tabular-nums px-2 py-0.5 rounded-[4px] bg-white/[0.025] border border-white/[0.08] shrink-0 ${
            flaggedCount > 0 ? 'text-[#F43F5E]' : 'text-[#8E9994]'
          }`}
        >
          {flaggedCount} / 3 flagged
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
        {ROAST_CRITIQUES.map((item) => {
          const isUnlocked = flaggedCount >= item.step;
          const isLatest = flaggedCount === item.step;
          const isAmber = item.tone === 'amber';
          const Icon = isAmber ? AlertTriangle : Flame;

          return (
            <div key={item.label} className="h-[76px] relative">
              <AnimatePresence mode="wait" initial={false}>
                {!isUnlocked ? (
                  <motion.div
                    key={`roast-wait-${item.step}`}
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="h-[76px] rounded-lg border border-dashed border-white/[0.07] bg-[#0A0D0C]/45 flex items-center justify-center font-mono text-[10px] text-[#5C6963]"
                  >
                    Scanning resume for weak signals...
                  </motion.div>
                ) : (
                  <motion.div
                    key={`roast-card-${item.step}`}
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, x: -14, scale: 0.96 }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={
                      prefersReduced
                        ? { duration: 0.1 }
                        : { type: 'spring', stiffness: 420, damping: 28 }
                    }
                    className={`h-[76px] rounded-lg border px-3 py-2 flex flex-col justify-between transition-[border-color,background-color,box-shadow] duration-300 ${
                      isLatest
                        ? isAmber
                          ? 'border-[#F59E0B]/55 bg-[#12100B] shadow-[0_0_20px_-8px_rgba(245,158,11,0.45)]'
                          : 'border-[#F43F5E]/55 bg-[#140E10] shadow-[0_0_20px_-8px_rgba(244,63,94,0.45)]'
                        : 'border-white/[0.08] bg-[#0A0D0C]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.06em] ${
                          isAmber ? 'text-[#F59E0B]' : 'text-[#F43F5E]'
                        }`}
                      >
                        <Icon size={12} strokeWidth={1.65} className="shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {item.step === 3 && (
                        <span className="font-mono text-[9.5px] text-[#F43F5E] shrink-0 hidden sm:inline">
                          Skip risk: High
                        </span>
                      )}
                    </div>

                    <p className="font-sans text-[11.5px] font-medium text-[#EDEDED] truncate leading-tight">
                      {item.burn}
                    </p>

                    <p className="font-mono text-[10px] text-[#3ECF8E] truncate leading-tight">
                      {item.fix}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
