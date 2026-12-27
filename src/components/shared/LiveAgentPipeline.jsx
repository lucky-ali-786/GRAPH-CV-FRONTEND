import React from 'react';
import { motion } from 'motion/react';
import { Check, AlertCircle } from 'lucide-react';
import { formatDurationMs } from '../../lib/graphcvV2Utils';
import { EASE_SILKY } from '../../lib/motion';

function normalizeStepStatus(step) {
  const s = String(step?.status || 'pending').toLowerCase();
  if (s === 'done' || s === 'completed' || s === 'success') return 'done';
  if (s === 'running' || s === 'active' || s === 'in_progress') return 'running';
  if (s === 'error' || s === 'failed') return 'error';
  return 'pending';
}

export default function LiveAgentPipeline({
  steps = [],
  defaultSteps = [],
  status = null,
  metrics = null,
  title = 'Live Agent Pipeline',
}) {
  const resolvedSteps =
    Array.isArray(steps) && steps.length > 0
      ? steps
      : defaultSteps.map((label, idx) => ({
          id: `step-${idx}`,
          label,
          status: status === 'COMPLETED' ? 'done' : idx === 0 && status === 'ACTIVE' ? 'running' : 'pending',
        }));

  const isComplete = status === 'COMPLETED';
  const isFailed = status === 'FAILED';

  return (
    <div className="glass-surface rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-secondary">
          {title}
        </span>
        <span
          className={`font-mono text-[11px] font-medium uppercase tracking-wider tabular-nums ${
            isComplete
              ? 'text-success'
              : isFailed
              ? 'text-danger'
              : status === 'ACTIVE' || status === 'WAITING'
              ? 'text-brand'
              : 'text-ink-muted'
          }`}
        >
          {isComplete ? 'Completed' : isFailed ? 'Failed' : status === 'ACTIVE' ? 'Running' : status === 'WAITING' ? 'Queued' : 'Standby'}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {resolvedSteps.map((step, idx) => {
          const st = normalizeStepStatus(step);
          const label = step.label || step.name || step.node || `Step ${idx + 1}`;
          const modelLabel = step.model || step.engine || null;
          const duration = formatDurationMs(step.durationMs);

          return (
            <motion.div
              key={step.id || step.node || label}
              initial={{ opacity: 0.85, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EASE_SILKY }}
              className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 transition-[border-color,background-color] duration-200 ${
                st === 'done'
                  ? 'bg-success-soft/60 border-success/30'
                  : st === 'running'
                  ? 'bg-brand-soft border-brand-border'
                  : st === 'error'
                  ? 'bg-danger-soft border-danger/35'
                  : 'glass-input'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="relative flex h-5 w-5 items-center justify-center shrink-0">
                  {st === 'done' && (
                    <span className="h-4.5 w-4.5 rounded-full bg-success/15 border border-success/40 flex items-center justify-center">
                      <Check size={10} strokeWidth={2.5} className="text-success" />
                    </span>
                  )}
                  {st === 'running' && (
                    <>
                      <motion.span
                        animate={{ scale: [1, 1.85], opacity: [0.55, 0] }}
                        transition={{ duration: 1.3, repeat: Infinity, ease: EASE_SILKY }}
                        className="absolute inset-0 rounded-full border border-brand"
                      />
                      <span className="h-2.5 w-2.5 rounded-full bg-brand" />
                    </>
                  )}
                  {st === 'error' && (
                    <AlertCircle size={15} strokeWidth={2} className="text-danger" />
                  )}
                  {st === 'pending' && (
                    <span className="h-2 w-2 rounded-full bg-ink-muted/40" />
                  )}
                </span>

                <span className="text-[13px] font-medium text-ink truncate">{label}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {modelLabel && (
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded-md border border-hairline bg-canvas/55 text-ink-secondary">
                    {modelLabel}
                  </span>
                )}
                <span className="font-mono text-[11px] tabular-nums text-ink-muted min-w-[44px] text-right">
                  {st === 'running' ? '...' : duration}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {isComplete && metrics && (metrics.totalDurationMs != null || metrics.totalTokens != null) && (
        <div className="pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
            Pipeline Telemetry
          </span>
          <div className="flex items-center gap-3 font-mono text-[11.5px] tabular-nums text-ink-secondary">
            {metrics.totalDurationMs != null && (
              <span>Total {formatDurationMs(metrics.totalDurationMs)}</span>
            )}
            {metrics.totalTokens != null && (
              <span>{Number(metrics.totalTokens).toLocaleString()} tokens</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
