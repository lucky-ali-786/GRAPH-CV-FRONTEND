import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Lightbulb } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import GlassButton from '../ui/GlassButton';
import { EASE_SILKY } from '../../lib/motion';

const EASE_OUT = EASE_SILKY;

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
  if (!type) return 'Enhancement';
  const cleaned = String(type).replace(/[_-]+/g, ' ').toLowerCase();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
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

  const result = data.result || {};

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

  const sections = [
    { title: 'Experience upgrades', data: result.experience_upgrades },
    { title: 'Project upgrades', data: result.project_upgrades },
    { title: 'Achievement upgrades', data: result.achievement_upgrades },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
      className="flex flex-col gap-7 pb-12"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div className="flex items-center gap-3.5">
          <GlassButton
            variant="secondary"
            size="icon-sm"
            icon={ArrowLeft}
            aria-label="Go back"
            onClick={() => navigate(-1)}
          />
          <div>
            <h1 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
              Enhancement Report
            </h1>
            <p className="text-[13px] text-ink-muted mt-0.5">{formatDate(data.createdAt)}</p>
          </div>
        </div>

        <span className={`text-[13px] font-medium self-start sm:self-auto ${statusColor}`}>
          {formatStatus(data.status)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-surface rounded-2xl p-2.5 overflow-hidden">
            <div className="rounded-xl overflow-hidden bg-canvas/70 border border-hairline max-h-[68vh] overflow-y-auto">
              <img
                src={data.resumeLinkUsed}
                alt="Submitted resume"
                className="w-full h-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-4 flex flex-col gap-3 text-[13px]">
            <div className="flex justify-between items-center pb-2.5 border-b border-hairline">
              <span className="text-ink-muted">Analyzed</span>
              <span className="text-ink font-medium">{formatDate(data.createdAt)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-ink-muted">Type</span>
              <span className="text-ink-secondary">{formatType(data.type)}</span>
            </div>
          </div>

          {result.general_ats_advice && (
            <div className="glass-surface rounded-2xl p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[13px] font-medium text-(--warn-text)">
                <Lightbulb size={14} strokeWidth={1.75} />
                ATS notes
              </div>
              <p className="text-[13px] text-ink-secondary leading-[1.6]">
                {result.general_ats_advice}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 flex flex-col gap-8">
          {sections.map((section, sIdx) => (
            <section key={section.title} className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-[15px] font-medium tracking-[-0.015em] text-ink whitespace-nowrap">
                  {section.title}
                </h2>
                <div className="flex-1 h-px bg-hairline" />
              </div>

              <div className="flex flex-col gap-3">
                {section.data && section.data.length > 0 ? (
                  section.data.map((item, iIdx) => (
                    <motion.div
                      key={iIdx}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: Math.min(sIdx * 0.08 + iIdx * 0.04, 0.3),
                        ease: EASE_OUT,
                      }}
                      className="glass-surface p-4 rounded-2xl flex gap-3 items-start"
                    >
                      <CheckCircle2
                        size={16}
                        strokeWidth={1.75}
                        className="text-(--pass-text) shrink-0 mt-0.5"
                      />
                      <p
                        className="text-[14px] leading-[1.6] text-ink"
                        dangerouslySetInnerHTML={{ __html: item }}
                      />
                    </motion.div>
                  ))
                ) : (
                  <p className="text-[13px] text-ink-muted">No items generated for this section.</p>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
