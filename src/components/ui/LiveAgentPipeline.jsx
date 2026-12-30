import React from 'react';
import { motion } from 'framer-motion';
import { Check, AlertCircle, Activity } from 'lucide-react';
import { formatElapsedMs, formatDurationShort } from '../../lib/formatters';

function normalizeNodeStatus(step) {
  const raw = String(step?.status || 'pending').toLowerCase();
  if (raw === 'done' || raw === 'completed' || raw === 'success') return 'done';
  if (raw === 'running' || raw === 'active' || raw === 'in_progress') return 'running';
  if (raw === 'error' || raw === 'failed') return 'error';
  return 'pending';
}

export default function LiveAgentPipeline({
  title = 'Workflow Progress',
  steps = [],
  defaultSteps = [],
  status = 'WAITING',
  metrics = null,
  elapsedMs = 0,
  bannerText = null,
}) {
  const resolvedSteps =
    Array.isArray(steps) && steps.length > 0
      ? steps
      : defaultSteps.map((label, idx) => ({
          id: `default-${idx}`,
          label,
          status:
            status === 'COMPLETED'
              ? 'done'
              : status === 'ACTIVE' && idx === 0
              ? 'running'
              : 'pending',
        }));

  const isRunning = status === 'WAITING' || status === 'ACTIVE';
  const isComplete = status === 'COMPLETED';
  const isFailed = status === 'FAILED';

  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Activity size={14} strokeWidth={1.65} className="text-[#3ECF8E] shrink-0" />
          <span className="text-sm font-medium text-[#EDEDED] truncate">{title}</span>
          {isRunning && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#F59E0B]/15 border border-[#F59E0B]/30 font-mono text-[10.5px] font-medium uppercase tracking-wider text-[#F59E0B]">
              Processing
            </span>
          )}
          {isComplete && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10.5px] font-medium uppercase tracking-wider text-[#3ECF8E]">
              Done
            </span>
          )}
          {isFailed && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F43F5E]/15 border border-[#F43F5E]/30 font-mono text-[10.5px] font-medium uppercase tracking-wider text-[#F43F5E]">
              Failed
            </span>
          )}
        </div>

        <span className="font-mono text-xs tabular-nums text-[#8E9994]">
          {formatElapsedMs(metrics?.totalDurationMs || elapsedMs)}
        </span>
      </div>

      {bannerText && (
        <div className="rounded-xl glass-well px-3.5 py-2.5 text-xs text-[#8E9994] leading-relaxed">
          {bannerText}
        </div>
      )}

      <div className="flex flex-col gap-2">
        {resolvedSteps.map((step, idx) => {
          const st = normalizeNodeStatus(step);
          const label = step.label || step.name || step.node || `Step ${idx + 1}`;
          const duration = formatDurationShort(step.durationMs);

          return (
            <motion.div
              key={step.id || step.node || label}
              initial={{ opacity: 0.75, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 transition-colors duration-200 ${
                st === 'done'
                  ? 'bg-[#3ECF8E]/[0.08] border-[#3ECF8E]/25'
                  : st === 'running'
                  ? 'bg-[#18201D] border-[#3ECF8E]/40'
                  : st === 'error'
                  ? 'bg-[#F43F5E]/[0.08] border-[#F43F5E]/30'
                  : 'glass-well'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="relative flex h-5 w-5 items-center justify-center shrink-0">
                  {st === 'done' && (
                    <span className="h-4.5 w-4.5 rounded-full bg-[#3ECF8E]/20 border border-[#3ECF8E]/40 flex items-center justify-center">
                      <Check size={10} strokeWidth={2.4} className="text-[#3ECF8E]" />
                    </span>
                  )}
                  {st === 'running' && (
                    <>
                      <motion.span
                        animate={{ scale: [1, 1.8], opacity: [0.55, 0] }}
                        transition={{ duration: 1.25, repeat: Infinity, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full border border-[#3ECF8E]"
                      />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#3ECF8E]" />
                    </>
                  )}
                  {st === 'error' && (
                    <AlertCircle size={15} strokeWidth={1.65} className="text-[#F43F5E]" />
                  )}
                  {st === 'pending' && (
                    <span className="h-2 w-2 rounded-full bg-[#4C5953]" />
                  )}
                </span>
                <span className="text-[13px] font-medium text-[#EDEDED] truncate">{label}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[11px] tabular-nums text-[#5C6963] min-w-[44px] text-right">
                  {st === 'running' ? '...' : duration}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
