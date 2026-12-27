import React from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import GlassButton from '../ui/GlassButton';

export default function JobErrorRefundNotice({ error, inputMeta, onRetry }) {
  const creditRefunded = Boolean(inputMeta?.creditRefunded);

  return (
    <div className="rounded-2xl bg-danger-soft border border-danger/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <AlertCircle size={18} strokeWidth={1.9} className="text-danger shrink-0 mt-0.5" />
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-ink">Evaluation could not complete</p>
            {creditRefunded && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-success-soft border border-success/35 font-mono text-[10.5px] font-medium text-success">
                <CheckCircle2 size={11} strokeWidth={2.2} />
                Credit automatically refunded
              </span>
            )}
          </div>
          <p className="text-[13px] text-ink-secondary leading-relaxed">
            {error || 'An unexpected error occurred while processing your request.'}
          </p>
        </div>
      </div>

      {onRetry && (
        <GlassButton variant="secondary" size="sm" onClick={onRetry} className="shrink-0 self-start sm:self-center">
          <RefreshCw size={13} strokeWidth={1.8} />
          <span>Retry</span>
        </GlassButton>
      )}
    </div>
  );
}
