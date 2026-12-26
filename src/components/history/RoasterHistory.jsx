import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Eye, ArrowRight } from 'lucide-react';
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
  if (!type) return 'Resume roast';
  const cleaned = String(type).replace(/[_-]+/g, ' ').toLowerCase();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export default function RoasterHistory() {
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
      const response = await fetch(`${API_BASE_URL}/resume/api/v1/history/roasts`, {
        credentials: 'include',
      });
      const result = await response.json();
      if (result.success && result.data) {
        setHistory(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch roast history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = (item) => {
    navigate('/roast-result-detail', { state: { data: item } });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            Roast History
          </h1>
          <p className="text-[14.5px] leading-[1.6] text-ink-secondary mt-1.5">
            Review past resume critique sessions and open any completed report.
          </p>
        </div>
        <GlassButton
          variant="primary"
          size="sm"
          iconRight={ArrowRight}
          onClick={() => navigate('/roaster')}
          className="self-start sm:self-auto"
        >
          New roast
        </GlassButton>
      </header>

      {loading ? (
        <div className="flex flex-col gap-2.5">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-14 rounded-2xl glass-surface animate-pulse" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="glass-surface rounded-2xl p-14 text-center flex flex-col items-center gap-4">
          <p className="text-sm text-ink-secondary">
            No roast history yet. Run your first critique to see results here.
          </p>
          <GlassButton variant="primary" size="sm" onClick={() => navigate('/roaster')}>
            Go to Roaster
          </GlassButton>
        </div>
      ) : (
        <div className="glass-surface rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="glass-elevated rounded-none border-x-0 border-t-0 shadow-none border-b border-hairline text-[12px] font-medium text-ink-muted">
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {history.map((item, index) => {
                  const statusClass =
                    item.status === 'COMPLETED'
                      ? 'text-(--pass-text)'
                      : item.status === 'FAILED'
                      ? 'text-(--crit-text)'
                      : 'text-ink-secondary';

                  return (
                    <motion.tr
                      key={item._id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.18,
                        delay: Math.min(index * 0.03, 0.2),
                        ease: EASE_OUT,
                      }}
                      className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors duration-150"
                    >
                      <td className="px-5 py-3.5">
                        <span className="text-[14px] text-ink font-medium">
                          {formatDate(item.createdAt)}
                        </span>
                        <span className="font-mono text-[13px] tabular-nums text-ink-muted ml-2.5">
                          {formatTime(item.createdAt)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[13px] font-medium ${statusClass}`}>
                          {formatStatus(item.status)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-[13.5px] text-ink-secondary">
                        {formatType(item.type)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <GlassButton
                          variant="secondary"
                          size="xs"
                          icon={Eye}
                          onClick={() => handleOpenDetail(item)}
                        >
                          View
                        </GlassButton>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}