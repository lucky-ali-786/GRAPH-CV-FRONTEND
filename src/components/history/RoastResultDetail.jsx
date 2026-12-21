import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, MessageSquareText } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AnimatedRoastIcon } from '../icons/AnimatedIcons';
import GlassButton from '../ui/GlassButton';
import { EASE_SILKY, DURATION } from '../../lib/motion';

function formatStatus(status) {
  if (!status) return 'Completed';
  const normalized = String(status).toUpperCase();
  if (normalized === 'COMPLETED') return 'Completed';
  if (normalized === 'FAILED') return 'Failed';
  if (normalized === 'PROCESSING' || normalized === 'ACTIVE') return 'In progress';
  if (normalized === 'PENDING' || normalized === 'WAITING') return 'Pending';
  const lower = String(status).toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function formatType(type) {
  if (!type) return 'your resume';
  return String(type).replace(/[_-]+/g, ' ').toLowerCase();
}

export default function RoastResultDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const data = location.state?.data;

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-sm text-ink-secondary">No critique data found.</p>
        <GlassButton variant="secondary" size="sm" onClick={() => navigate('/roaster-history')}>
          Return to Roast History
        </GlassButton>
      </div>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const statusColor =
    !data.status || data.status === 'COMPLETED'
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

        <div className="text-right">
          <p className="text-[12px] text-ink-muted">Status</p>
          <p className={`text-[13px] font-medium ${statusColor}`}>{formatStatus(data.status)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        <div className="xl:col-span-5 flex flex-col gap-4 xl:sticky xl:top-20">
          <div className="glass-surface rounded-2xl overflow-hidden p-2.5">
            <div className="rounded-xl overflow-hidden max-h-[72vh] overflow-y-auto bg-canvas/70 border border-hairline">
              <img
                src={data.resumeLinkUsed}
                alt="Submitted resume"
                className="w-full h-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-4 flex items-center justify-between text-[13px]">
            <span className="text-ink-muted">Analyzed</span>
            <span className="text-ink font-medium">{formatDate(data.createdAt)}</span>
          </div>
        </div>

        <div className="xl:col-span-7 flex flex-col gap-5">
          <div>
            <h1 className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.15] text-ink flex items-center gap-2.5">
              <AnimatedRoastIcon size={22} className="text-ink-secondary shrink-0" />
              Roast Critique Report
            </h1>
            <p className="text-[14.5px] leading-[1.6] text-ink-secondary mt-1.5">
              Detailed critique returned by the roast agent for {formatType(data.type)}.
            </p>
          </div>

          <div className="glass-surface rounded-2xl overflow-hidden">
            <div className="h-11 px-5 border-b border-hairline glass-elevated rounded-none border-x-0 border-t-0 shadow-none flex items-center gap-2 text-[13px] font-medium text-ink-secondary">
              <MessageSquareText size={14} strokeWidth={1.65} className="text-ink-muted" />
              <span>Critique feedback</span>
            </div>
            <div className="p-6 text-[14.5px] leading-[1.7] text-ink whitespace-pre-wrap">
              {data.result?.roast}
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[13.5px] text-ink-secondary leading-[1.6]">
              Apply the flagged changes in Enhancer or edit your source directly in LaTeX Editor.
            </p>
            <GlassButton
              variant="primary"
              size="sm"
              onClick={() => navigate('/enhancer')}
            >
              Open Enhancer
            </GlassButton>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
