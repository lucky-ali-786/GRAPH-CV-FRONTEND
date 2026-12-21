import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { History, ExternalLink, ArrowRight } from 'lucide-react';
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
  if (!type) return 'Enhancement';
  const cleaned = String(type).replace(/[_-]+/g, ' ').toLowerCase();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export default function EnhancerHistory() {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/resume/api/v1/history/enhancements`, {
          credentials: 'include',
        });
        const result = await response.json();

        if (response.ok && result.data) {
          setHistory(result.data);
        } else {
          setError(result.message || 'Failed to load enhancement archive.');
        }
      } catch (err) {
        setError('Network error. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleViewDetail = (item) => {
    navigate('/enhancement-result-detail', { state: { data: item } });
  };

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            Enhancement History
          </h1>
          <p className="text-[14.5px] leading-[1.6] text-ink-secondary mt-1.5">
            Open past bullet rewrite runs across experience, projects, and achievements.
          </p>
        </div>
        <GlassButton
          variant="primary"
          size="sm"
          iconRight={ArrowRight}
          onClick={() => navigate('/enhancer')}
          className="self-start sm:self-auto"
        >
          New enhancement
        </GlassButton>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((k) => (
            <div key={k} className="h-36 rounded-2xl glass-surface animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="glass-surface rounded-2xl border-(--crit-text)/25 p-10 text-center">
          <h2 className="text-[15px] font-medium text-(--crit-text) mb-1">
            Unable to load history
          </h2>
          <p className="text-sm text-ink-secondary">{error}</p>
        </div>
      ) : history.length === 0 ? (
        <div className="glass-surface rounded-2xl p-14 text-center flex flex-col items-center gap-4">
          <p className="text-sm text-ink-secondary">No enhancement runs recorded yet.</p>
          <GlassButton variant="primary" size="sm" onClick={() => navigate('/enhancer')}>
            Go to Enhancer
          </GlassButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {history.map((log, index) => {
            const statusClass =
              log.status === 'COMPLETED'
                ? 'text-(--pass-text)'
                : log.status === 'FAILED'
                ? 'text-(--crit-text)'
                : 'text-ink-secondary';

            return (
              <motion.div
                key={log._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.2), ease: EASE_OUT }}
                className="glass-surface-hover rounded-2xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-canvas/55 border border-hairline flex items-center justify-center shrink-0">
                      <History size={15} strokeWidth={1.65} className="text-ink-secondary" />
                    </div>
                    <div>
                      <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">
                        Resume enhancement
                      </p>
                      <p className="text-[13px] text-ink-muted mt-0.5">
                        {formatDate(log.createdAt)}
                      </p>
                    </div>
                  </div>

                  <span className={`text-[13px] font-medium ${statusClass}`}>
                    {formatStatus(log.status)}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3.5 border-t border-hairline">
                  <span className="text-[13px] text-ink-muted">{formatType(log.type)}</span>
                  <GlassButton
                    variant="secondary"
                    size="xs"
                    icon={ExternalLink}
                    onClick={() => handleViewDetail(log)}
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