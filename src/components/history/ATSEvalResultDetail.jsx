import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import GlassButton from '../ui/GlassButton';
import EvaluationReportView from '../shared/EvaluationReportView';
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

  const statusColor =
    data.status === 'COMPLETED'
      ? 'text-success'
      : data.status === 'FAILED'
      ? 'text-danger'
      : 'text-ink-secondary';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.surface, ease: EASE_SILKY }}
      className="flex flex-col gap-6 pb-10"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-5">
        <GlassButton variant="secondary" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={14} strokeWidth={1.8} />
          <span>Back</span>
        </GlassButton>
        <div className="flex items-center gap-3 text-[13px]">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted hidden sm:inline">
            ATS Scorecard
          </span>
          <span className={`font-medium ${statusColor}`}>{formatStatus(data.status)}</span>
        </div>
      </div>

      <EvaluationReportView job={data} />
    </motion.div>
  );
}
