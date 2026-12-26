import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, FileText, Briefcase, ShieldAlert, AlignLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import GlassButton from '../ui/GlassButton';
import { EASE_SILKY, DURATION } from '../../lib/motion';

function formatStatus(status) {
  if (!status) return 'Pending';
  const normalized = String(status).toUpperCase();
  if (normalized === 'COMPLETED') return 'Completed';
  if (normalized === 'FAILED') return 'Failed';
  if (normalized === 'PROCESSING' || normalized === 'ACTIVE') return 'In progress';
  if (normalized === 'PENDING' || normalized === 'WAITING') return 'Pending';
  const lower = String(status).toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function formatType(type) {
  if (!type) return '';
  const cleaned = String(type).replace(/[_-]+/g, ' ').toLowerCase();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export default function ATSEvalResultDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const data = location.state?.data;

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-sm text-ink-secondary">No evaluation data found.</p>
        <GlassButton variant="secondary" size="sm" onClick={() => navigate('/ats-match-history')}>
          Return to ATS History
        </GlassButton>
      </div>
    );
  }

  const hasResult = data.status === 'COMPLETED' && data.result;
  const result = hasResult ? data.result : {};

  const scoreValue = result.overall_score;
  const scoreColor =
    scoreValue >= 80
      ? 'text-(--pass-text)'
      : scoreValue >= 60
      ? 'text-(--warn-text)'
      : 'text-(--crit-text)';

  const statusColor =
    data.status === 'COMPLETED'
      ? 'text-(--pass-text)'
      : data.status === 'FAILED'
      ? 'text-(--crit-text)'
      : 'text-ink-secondary';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.surface, ease: EASE_SILKY }}
      className="flex flex-col gap-7"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-5">
        <GlassButton
          variant="secondary"
          size="sm"
          icon={ArrowLeft}
          onClick={() => navigate(-1)}
        >
          Back
        </GlassButton>

        <div className="flex items-center gap-3 text-[13px]">
          {data.type && (
            <span className="text-ink-muted hidden sm:inline">{formatType(data.type)}</span>
          )}
          <span className={`font-medium ${statusColor}`}>{formatStatus(data.status)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-[13px] font-medium text-ink-secondary">
            <FileText size={14} strokeWidth={1.65} className="text-ink-muted" />
            Resume image
          </div>
          <div className="glass-surface rounded-2xl p-2.5">
            <div className="rounded-xl overflow-hidden max-h-[55vh] overflow-y-auto bg-canvas/70 border border-hairline">
              <img
                src={data.resumeLinkUsed}
                alt="Resume submitted for evaluation"
                className="w-full h-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-[13px] font-medium text-ink-secondary">
            <Briefcase size={14} strokeWidth={1.65} className="text-ink-muted" />
            Job description image
          </div>
          <div className="glass-surface rounded-2xl p-2.5">
            <div className="rounded-xl overflow-hidden max-h-[55vh] overflow-y-auto bg-canvas/70 border border-hairline min-h-[160px] flex items-center justify-center">
              {data.jd ? (
                <img
                  src={data.jd}
                  alt="Job description submitted for evaluation"
                  className="w-full h-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <p className="text-[13px] text-ink-muted p-8">Job description image unavailable.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 border-t border-hairline">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-surface rounded-2xl p-7 flex flex-col items-center text-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Overall ATS score
            </span>
            <span
              className={`font-mono text-6xl font-medium tracking-[-0.03em] tabular-nums leading-none mt-1 ${
                scoreValue ? scoreColor : 'text-ink-secondary'
              }`}
            >
              {scoreValue || '--'}
            </span>
            <div className="mt-4 pt-4 border-t border-hairline w-full">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Final fit rating
              </span>
              <p className="text-sm font-medium text-ink mt-1">
                {result.final_fit || 'Pending'}
              </p>
            </div>
          </div>

          {result.critical_flags && result.critical_flags.length > 0 && (
            <div className="glass-surface rounded-2xl border-(--crit-text)/25 p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-[13px] font-medium text-(--crit-text)">
                <ShieldAlert size={14} strokeWidth={1.75} />
                Flagged gaps
              </div>
              <div className="flex flex-col gap-2">
                {result.critical_flags.map((flag, idx) => (
                  <p
                    key={idx}
                    className="text-[13px] text-ink-secondary leading-[1.55] bg-canvas/45 border border-(--crit-text)/15 rounded-xl p-3"
                  >
                    {flag}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
          <div className="glass-surface rounded-2xl overflow-hidden h-full flex flex-col">
            <div className="h-11 px-5 border-b border-hairline glass-elevated rounded-none border-x-0 border-t-0 shadow-none flex items-center gap-2 text-[13px] font-medium text-ink-secondary">
              <AlignLeft size={14} strokeWidth={1.65} className="text-ink-muted" />
              <span>Summary</span>
            </div>
            <div className="p-6 text-[14.5px] leading-[1.7] text-ink flex-1 overflow-y-auto">
              {result.executive_summary ? (
                <p className="whitespace-pre-wrap">{result.executive_summary}</p>
              ) : result.error ? (
                <div className="text-(--crit-text) text-[13.5px] whitespace-pre-wrap leading-relaxed">
                  {result.error}
                </div>
              ) : (
                <p className="text-ink-muted text-sm">Summary pending generation.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
