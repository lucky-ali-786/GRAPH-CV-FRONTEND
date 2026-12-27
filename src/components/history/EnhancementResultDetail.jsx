import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import GlassButton from '../ui/GlassButton';
import EnhancementReportView from '../shared/EnhancementReportView';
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

export default function EnhancementResultDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const data = location.state?.data;

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-sm text-ink-secondary">No enhancement report found.</p>
        <GlassButton variant="secondary" size="sm" onClick={() => navigate('/enhancer-history')}>
          Return to history
        </GlassButton>
      </div>
    );
  }

  const formattedDate = data.createdAt
    ? new Date(data.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '';

  const statusColor =
    !data.status || data.status === 'COMPLETED'
      ? 'text-success'
      : data.status === 'FAILED'
      ? 'text-danger'
      : 'text-ink-secondary';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.surface, ease: EASE_SILKY }}
      className="flex flex-col gap-6 pb-12"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div className="flex items-center gap-3.5">
          <GlassButton
            variant="secondary"
            size="icon-sm"
            aria-label="Go back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={14} strokeWidth={1.8} />
          </GlassButton>
          <div>
            <h1 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
              Enhancement Report
            </h1>
            {formattedDate && <p className="text-[13px] text-ink-muted mt-0.5">{formattedDate}</p>}
          </div>
        </div>
        <span className={`text-[13px] font-medium self-start sm:self-auto ${statusColor}`}>
          {formatStatus(data.status)}
        </span>
      </div>

      <EnhancementReportView job={data} />
    </motion.div>
  );
}
