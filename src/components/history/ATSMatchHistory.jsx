import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlassButton from '../ui/GlassButton';
import { EASE_SILKY } from '../../lib/motion';

const EASE_OUT = EASE_SILKY;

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

export default function ATSMatchHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/resume/api/v1/history/evaluations`, {
        credentials: 'include',
      });
      const result = await response.json();
      if (result.success && result.data) {
        setHistory(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch evaluation history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = (item) => {
    navigate('/atseval-result-detail', { state: { data: item } });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            ATS Match History
          </h1>
          <p className="text-[14.5px] leading-[1.6] text-ink-secondary mt-1.5">
            Compare past alignment scores, fit ratings, and flagged gaps across target roles.
          </p>
        </div>
        <GlassButton
          variant="primary"
          size="sm"
          iconRight={ArrowRight}
          onClick={() => navigate('/ats-match')}
          className="self-start sm:self-auto"
        >
          New evaluation
        </GlassButton>
      </header>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-24 rounded-2xl glass-surface animate-pulse" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="glass-surface rounded-2xl p-14 text-center flex flex-col items-center gap-4">
          <p className="text-sm text-ink-secondary">No ATS evaluations recorded yet.</p>
          <GlassButton variant="primary" size="sm" onClick={() => navigate('/ats-match')}>
            Go to ATS Match
          </GlassButton>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {history.map((item, index) => {
            const hasResult = item.status === 'COMPLETED' && item.result;
            const score = hasResult ? item.result.overall_score : 0;
            const fit = hasResult ? item.result.final_fit : 'Not available';

            const scoreClass =
              item.status === 'FAILED'
                ? 'text-(--crit-text)'
                : score >= 80
                ? 'text-(--pass-text)'
                : score >= 60
                ? 'text-(--warn-text)'
                : 'text-ink';

            const statusClass =
              item.status === 'COMPLETED'
                ? 'text-(--pass-text)'
                : item.status === 'FAILED'
                ? 'text-(--crit-text)'
                : 'text-ink-secondary';

            return (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.2), ease: EASE_OUT }}
                className="glass-surface-hover rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-xl bg-canvas/55 border border-hairline flex flex-col items-center justify-center shrink-0">
                    <span
                      className={`font-mono text-xl font-medium tabular-nums leading-none ${scoreClass}`}
                    >
                      {item.status === 'FAILED' ? '--' : score || '--'}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mt-1">
                      score
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h2 className="text-[15px] font-medium tracking-[-0.015em] text-ink">
                      Alignment evaluation
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
                      <span>{formatDate(item.createdAt)}</span>
                      {item.type && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{formatType(item.type)}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${statusClass}`}>
                        {formatStatus(item.status)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="text-[13px] text-ink-secondary">
                    Fit: <span className="font-medium text-ink">{fit}</span>
                  </span>
                  <GlassButton
                    variant="secondary"
                    size="xs"
                    icon={ExternalLink}
                    onClick={() => handleOpenDetail(item)}
                  >
                    Open report
                  </GlassButton>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}