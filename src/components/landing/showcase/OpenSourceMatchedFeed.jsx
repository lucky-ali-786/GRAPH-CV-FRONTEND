import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Star } from 'lucide-react';

const MATCHED_ISSUES = [
  {
    step: 1,
    repo: 'vercel/next.js',
    skill: 'TypeScript',
    stars: '128k',
    title: 'Fix route prefetch header mismatch on nested layouts',
    meta: '#74219 · Unassigned · 2 comments · Active 1d ago',
  },
  {
    step: 2,
    repo: 'fastapi/fastapi',
    skill: 'Python',
    stars: '84.6k',
    title: 'Add timeout guard for streaming background response tasks',
    meta: '#12814 · Unassigned · 1 comment · Active 2d ago',
  },
  {
    step: 3,
    repo: 'gin-gonic/gin',
    skill: 'Go',
    stars: '81.4k',
    title: 'Avoid redundant slice allocation in context param parser',
    meta: '#4192 · Unassigned · 3 comments · Active 3d ago',
  },
];

export default function OpenSourceMatchedFeed({ matchedCount, prefersReduced }) {
  return (
    <div className="bg-[#111614] border border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] rounded-xl h-full w-full p-4 relative overflow-hidden flex flex-col justify-between cursor-default select-none">
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/[0.07] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-1.5 h-1.5 rounded-full bg-[#3ECF8E] shrink-0 ${
              prefersReduced ? '' : 'animate-pulse'
            }`}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E9994] truncate">
            MATCHED GITHUB ISSUES
          </span>
        </div>

        <span className="font-mono text-[11px] tracking-[0.03em] tabular-nums px-2 py-0.5 rounded-[4px] bg-white/[0.025] border border-white/[0.08] text-[#3ECF8E] shrink-0">
          {matchedCount} / 12 today
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
        {MATCHED_ISSUES.map((issue) => {
          const isUnlocked = matchedCount >= issue.step;
          const isLatest = matchedCount === issue.step;

          return (
            <div key={issue.repo} className="h-[76px] relative">
              <AnimatePresence mode="wait" initial={false}>
                {!isUnlocked ? (
                  <motion.div
                    key={`slot-wait-${issue.step}`}
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="h-[76px] rounded-xl border border-dashed border-white/[0.07] bg-[#0A0D0C]/45 flex items-center justify-center font-mono text-[10px] text-[#5C6963]"
                  >
                    Waiting for skill match...
                  </motion.div>
                ) : (
                  <motion.div
                    key={`slot-card-${issue.step}`}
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
                    className={`h-[76px] rounded-xl border px-3 py-2 flex flex-col justify-between transition-[border-color,background-color,box-shadow] duration-300 ${
                      isLatest
                        ? 'border-[#3ECF8E]/60 bg-[#0D1311] shadow-[0_0_20px_-8px_rgba(62,207,142,0.45)]'
                        : 'border-white/[0.08] bg-[#0A0D0C]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono text-[11px] text-[#8E9994] truncate">
                          {issue.repo}
                        </span>
                        <span className="px-2 py-0.5 rounded-[5px] bg-[#3ECF8E]/10 border border-[#3ECF8E]/35 text-[#3ECF8E] font-mono text-[10px] leading-none shrink-0">
                          {issue.skill}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-[#8E9994] shrink-0">
                        <Star size={10.5} strokeWidth={1.65} className="text-[#5C6963]" />
                        <span>{issue.stars}</span>
                      </span>
                    </div>

                    <p className="font-sans text-xs font-medium text-[#EDEDED] truncate leading-tight">
                      {issue.title}
                    </p>

                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span className="font-mono text-[10px] text-[#5C6963] truncate">
                        {issue.meta}
                      </span>
                      <ArrowUpRight
                        size={12}
                        strokeWidth={1.65}
                        className="text-[#3ECF8E] shrink-0"
                      />
                    </div>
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
