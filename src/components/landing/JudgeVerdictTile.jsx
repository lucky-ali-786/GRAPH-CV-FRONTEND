import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { JUDGE_TABS, JUDGE_VERDICT_DATA } from '../../data/landingShowcase';
import { EASE_SILKY, DURATION } from '../../lib/motion';

export default function JudgeVerdictTile() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: DURATION.reveal, delay: 0.1, ease: EASE_SILKY }}
      className="md:col-span-7 glass-surface-hover rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 overflow-hidden"
    >
      <div className="rounded-xl glass-input overflow-hidden">
        <div className="px-4 py-3 border-b border-hairline glass-elevated flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xl font-medium tabular-nums text-ink leading-none">
              {JUDGE_VERDICT_DATA.score}
            </span>
            <div className="flex flex-col">
              <span className="text-[12px] font-medium text-success leading-tight">
                {JUDGE_VERDICT_DATA.fitLabel}
              </span>
              <span className="text-[11px] text-ink-muted">Alignment score</span>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Verdict preview sections"
            className="inline-flex items-center p-0.5 rounded-[11px] glass-input"
          >
            {JUDGE_TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3 py-1 text-[12px] font-medium rounded-[9px] transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    selected ? 'text-ink' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="judgeVerdictTab"
                      transition={{ duration: DURATION.ui, ease: EASE_SILKY }}
                      className="absolute inset-0 rounded-[9px] glass-elevated"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 sm:p-5 min-h-[150px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: DURATION.micro, ease: EASE_SILKY }}
                className="flex flex-col gap-4"
              >
                <p className="text-[13.5px] font-normal text-ink-secondary leading-[1.6]">
                  {JUDGE_VERDICT_DATA.summary}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {JUDGE_VERDICT_DATA.matchedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-success-soft border border-success/25 text-[11.5px] font-medium text-ink"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'missing' && (
              <motion.div
                key="missing"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: DURATION.micro, ease: EASE_SILKY }}
                className="flex flex-col gap-3"
              >
                <p className="text-[13px] text-ink-secondary">
                  Skills highlighted in the job description that are missing from your resume:
                </p>
                <div className="flex flex-wrap gap-2">
                  {JUDGE_VERDICT_DATA.missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-warning-soft border border-warning/30 text-xs font-medium text-warning"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'rewrites' && (
              <motion.div
                key="rewrites"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: DURATION.micro, ease: EASE_SILKY }}
                className="flex flex-col gap-2.5"
              >
                {JUDGE_VERDICT_DATA.rewrites.map((item) => (
                  <div
                    key={item.section}
                    className="rounded-xl bg-canvas/55 border border-hairline p-3 flex flex-col gap-1"
                  >
                    <span className="text-[11px] font-medium text-ink-muted">{item.section}</span>
                    <p className="text-[12px] text-ink-secondary">
                      <span className="line-through opacity-75">{item.before}</span>
                    </p>
                    <p className="text-[12.5px] text-ink flex items-start gap-1.5">
                      <ArrowRight size={13} className="text-success shrink-0 mt-0.5" />
                      <span>{item.after}</span>
                    </p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-[15.5px] font-medium tracking-[-0.015em] text-ink">
          Role-Focused Final Verdict
        </h3>
        <p className="text-[13.5px] font-normal text-ink-secondary leading-[1.6]">
          See your match score, missing skills, and ready-to-use bullet rewrites in one place.
        </p>
      </div>
    </motion.div>
  );
}
