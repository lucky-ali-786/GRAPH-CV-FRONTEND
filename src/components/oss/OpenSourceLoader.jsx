import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { GitPullRequest } from 'lucide-react';
import AnimatedIcon from '../ui/AnimatedIcon';

function SkeletonIssueCard() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl bg-[#111614] border border-white/[0.06] p-5 flex flex-col justify-between gap-4 min-h-[212px]"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="skeleton-block h-3.5 w-36 rounded-md" />
          <div className="flex items-center gap-2 shrink-0">
            <div className="skeleton-block h-3.5 w-12 rounded-md" />
            <div className="skeleton-block h-5 w-16 rounded-md" />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <div className="skeleton-block h-4 w-[88%] rounded-md" />
          <div className="skeleton-block h-4 w-[56%] rounded-md" />
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="skeleton-block h-3 w-full rounded-md" />
          <div className="skeleton-block h-3 w-[74%] rounded-md" />
        </div>

        <div className="mt-3.5 flex items-center gap-1.5">
          <div className="skeleton-block h-5 w-20 rounded-md" />
          <div className="skeleton-block h-5 w-24 rounded-md" />
          <div className="skeleton-block h-5 w-16 rounded-md" />
        </div>
      </div>

      <div className="pt-3.5 border-t border-white/[0.06] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="skeleton-block h-3 w-16 rounded-md" />
          <div className="skeleton-block h-3 w-10 rounded-md" />
          <div className="skeleton-block h-3 w-20 rounded-md" />
        </div>
        <div className="skeleton-block h-3.5 w-20 rounded-md" />
      </div>
    </div>
  );
}

export default function OpenSourceLoader() {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      role="status"
      aria-live="polite"
      className="mt-6 space-y-5"
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#111614] border border-[#3ECF8E]/20 p-6 sm:p-7 flex flex-col items-center text-center">
        <div className="relative flex items-center justify-center w-14 h-14">
          {!prefersReduced && (
            <>
              <motion.span
                aria-hidden="true"
                initial={{ scale: 1, opacity: 0.55 }}
                animate={{ scale: 1.75, opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border border-[#3ECF8E]/40"
              />
              <motion.span
                aria-hidden="true"
                initial={{ scale: 1, opacity: 0.45 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 1.8, delay: 0.55, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border border-[#3ECF8E]/25"
              />
            </>
          )}
          <div className="relative z-10 w-12 h-12 rounded-xl bg-[#070A09] border border-[#3ECF8E]/30 flex items-center justify-center text-[#3ECF8E]">
            <AnimatedIcon icon={GitPullRequest} effect="pulse" size={20} strokeWidth={1.65} />
          </div>
        </div>

        <p className="mt-4 font-mono text-xs sm:text-[13px] text-[#EDEDED] tracking-[-0.01em]">
          Matching active issues to your stack...
        </p>
        <p className="mt-1 font-mono text-[11px] text-[#5C6963]">
          Filtering open, unassigned repositories from your saved resume skills
        </p>

        <div className="mt-4 w-full max-w-xs h-1 rounded-[3px] bg-[#070A09] border border-white/[0.06] overflow-hidden">
          {prefersReduced ? (
            <div className="h-full w-2/3 rounded-[3px] bg-[#3ECF8E]/70" />
          ) : (
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '200%' }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-1/2 rounded-[3px] bg-[#3ECF8E]/80"
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SkeletonIssueCard />
        <SkeletonIssueCard />
        <SkeletonIssueCard />
        <SkeletonIssueCard />
      </div>
    </motion.div>
  );
}
