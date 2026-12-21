import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GitMerge } from 'lucide-react';
import { EVALUATION_NODES, getNodeStatusNote } from '../../data/landingShowcase';
import { EASE_SILKY, DURATION } from '../../lib/motion';

export default function ThreeNodeJudgeTile() {
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const activeId = hoveredId ?? selectedId;
  const statusNote = getNodeStatusNote(EVALUATION_NODES, activeId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: DURATION.reveal, delay: 0.05, ease: EASE_SILKY }}
      className="md:col-span-5 glass-surface-hover rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 overflow-hidden"
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_20px_auto] items-center gap-3 sm:gap-0">
          <div className="flex flex-col gap-2">
            {EVALUATION_NODES.map((node) => {
              const isActive = activeId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId((prev) => (prev === node.id ? null : node.id))}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(node.id)}
                  onBlur={() => setHoveredId(null)}
                  aria-pressed={selectedId === node.id}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-[border-color,background-color] duration-150 cursor-pointer ${
                    isActive
                      ? 'glass-elevated border-brand-border'
                      : 'glass-input hover:border-hairline-hover'
                  }`}
                >
                  <span className="text-[12.5px] font-medium text-ink truncate">
                    {node.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-150 ${
                      isActive ? 'bg-brand' : 'bg-ink-muted/40'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center justify-center h-full" aria-hidden="true">
            <div className="relative w-full h-[104px] flex items-center">
              <div
                className={`absolute left-0 top-0 bottom-0 w-px transition-colors duration-150 ${
                  activeId ? 'bg-brand/55' : 'bg-hairline-hover'
                }`}
              />
              <div
                className={`w-full h-px transition-colors duration-150 ${
                  activeId ? 'bg-brand/70' : 'bg-hairline-hover'
                }`}
              />
            </div>
          </div>

          <div
            className={`px-4 py-5 rounded-xl glass-elevated flex flex-col items-center justify-center text-center gap-1.5 min-w-[118px] transition-[border-color] duration-150 ${
              activeId ? 'border-brand-border' : 'border-hairline-hover'
            }`}
          >
            <GitMerge
              size={16}
              strokeWidth={1.65}
              className={activeId ? 'text-brand' : 'text-ink'}
            />
            <span className="text-[12.5px] font-semibold text-ink whitespace-nowrap">
              Final Verdict
            </span>
            <span className="text-[11px] text-ink-muted">Combined summary</span>
          </div>
        </div>

        <div className="pt-3 border-t border-hairline min-h-[42px] flex items-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={activeId || 'default'}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: DURATION.micro, ease: EASE_SILKY }}
              className="text-[12.5px] font-normal text-ink-secondary leading-[1.55]"
            >
              {statusNote}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-[15.5px] font-medium tracking-[-0.015em] text-ink">
          Three-Perspective Review
        </h3>
        <p className="text-[13.5px] font-normal text-ink-secondary leading-[1.6]">
          Three focused reviewers assess your resume before one combined verdict prioritizes what to fix.
        </p>
      </div>
    </motion.div>
  );
}
