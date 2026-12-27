import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import GlassButton from '../ui/GlassButton';
import CritiqueReportView from '../shared/CritiqueReportView';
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
      className="flex flex-col gap-6 pb-10"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-5">
        <GlassButton variant="secondary" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={14} strokeWidth={1.8} />
          <span>Back</span>
        </GlassButton>
        <div className="flex items-center gap-3 text-[13px]">
          {formattedDate && <span className="text-ink-muted hidden sm:inline">{formattedDate}</span>}
          <span className={`font-medium ${statusColor}`}>{formatStatus(data.status)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {data.resumeLinkUsed && (
          <div className="xl:col-span-4 glass-surface rounded-2xl p-2.5 xl:sticky xl:top-20">
            <div className="rounded-xl overflow-hidden max-h-[68vh] overflow-y-auto bg-canvas/70 border border-hairline">
              <img
                src={data.resumeLinkUsed}
                alt="Submitted resume"
                className="w-full h-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        )}

        <div className={data.resumeLinkUsed ? 'xl:col-span-8 flex flex-col gap-5' : 'xl:col-span-12 flex flex-col gap-5'}>
          <CritiqueReportView job={data} />

          <div className="glass-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[13.5px] text-ink-secondary leading-[1.6]">
              Apply the flagged changes in JD Tailor &amp; LaTeX or edit your source directly in LaTeX Editor.
            </p>
            <GlassButton variant="primary" size="sm" onClick={() => navigate('/enhance')}>
              Open JD Tailor
            </GlassButton>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
