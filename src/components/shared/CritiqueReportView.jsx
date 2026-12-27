import React from 'react';
import { MessageSquareText, AlertCircle } from 'lucide-react';
import { getStoredSafeString } from '../../lib/graphcvV2Utils';
import ShareReportButton from './ShareReportButton';
import ExportReportButton from './ExportReportButton';

export default function CritiqueReportView({ job, showActions = true }) {
  const result = job?.result || {};
  const cards = Array.isArray(result.critique_cards) ? result.critique_cards : [];

  return (
    <div className="flex flex-col gap-5">
      {showActions && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <ShareReportButton
            jobId={job?.jobId || job?._id}
            initialShareEnabled={job?.shareEnabled}
            initialShareToken={job?.shareToken}
          />
          <ExportReportButton job={job} />
        </div>
      )}

      {result.roast && (
        <div className="glass-surface rounded-2xl overflow-hidden">
          <div className="h-11 px-5 border-b border-hairline glass-elevated flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            <MessageSquareText size={13} strokeWidth={1.7} />
            <span>Critique Feedback</span>
          </div>
          <div className="p-6 text-[14.5px] leading-[1.7] text-ink whitespace-pre-wrap">
            {result.roast}
          </div>
        </div>
      )}

      {cards.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cards.map((card, idx) => (
            <div key={idx} className="glass-surface rounded-2xl p-5 flex flex-col gap-2.5">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-warning">
                <AlertCircle size={12} strokeWidth={2} />
                <span>{card.section || `Finding ${String(idx + 1).padStart(2, '0')}`}</span>
              </div>
              {card.issue && (
                <p className="text-[13.5px] font-medium text-ink leading-relaxed">
                  {getStoredSafeString(card.issue)}
                </p>
              )}
              {card.fix && (
                <p className="text-[13px] text-ink-secondary leading-relaxed rounded-xl bg-success-soft/50 border border-success/25 px-3 py-2">
                  {getStoredSafeString(card.fix)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
