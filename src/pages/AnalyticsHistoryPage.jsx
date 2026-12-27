import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Share2,
  Loader2,
  FileText,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { getAnalyticsSummary, getUnifiedHistory } from '../services/graphcvApi';
import {
  JOB_TYPE_META,
  normalizeJobType,
  formatRelativeTime,
  extractJobMetricLabel,
  getStoredSafeString,
} from '../lib/graphcvV2Utils';
import { useAuth } from '../context/AuthContext';
import GlassButton from '../components/ui/GlassButton';

const FILTER_TABS = [
  { id: 'ALL', label: 'All' },
  { id: 'EVALUATION', label: 'ATS Scorecards' },
  { id: 'ENHANCEMENT', label: 'JD Tailoring' },
  { id: 'PROOF_AUDIT', label: 'Proof Audits' },
  { id: 'COMPARISON', label: 'Version Compares' },
  { id: 'INTERVIEW_BRIEF', label: 'Interview Briefs' },
  { id: 'ROAST', label: 'Critiques' },
];

const STATUS_BADGE_CLASSES = {
  COMPLETED: 'bg-success-soft border-success/35 text-success',
  ACTIVE: 'bg-brand-soft border-brand-border text-brand',
  WAITING: 'bg-warning-soft border-warning/35 text-warning',
  FAILED: 'bg-danger-soft border-danger/35 text-danger',
};

function ScoreSparkline({ points = [] }) {
  if (!Array.isArray(points) || points.length === 0) {
    return (
      <span className="font-mono text-[10.5px] text-ink-muted">No trend data yet</span>
    );
  }
  const values = points
    .map((p) => (typeof p === 'number' ? p : Number(p?.score ?? p?.overall_score ?? p?.value)))
    .filter((n) => Number.isFinite(n));

  if (values.length === 0) {
    return (
      <span className="font-mono text-[10.5px] text-ink-muted">No trend data yet</span>
    );
  }

  const max = Math.max(100, ...values);
  const barWidth = 10;
  const gap = 4;
  const height = 28;
  const width = values.length * barWidth + Math.max(0, values.length - 1) * gap;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="ATS score progression"
      className="max-w-full"
    >
      {values.map((val, idx) => {
        const clamped = Math.max(6, Math.round((val / max) * height));
        const x = idx * (barWidth + gap);
        const y = height - clamped;
        const fill = val >= 80 ? 'var(--color-success)' : val >= 60 ? 'var(--color-brand)' : 'var(--color-warning)';
        return (
          <rect
            key={idx}
            x={x}
            y={y}
            width={barWidth}
            height={clamped}
            rx={3}
            fill={fill}
            opacity={idx === values.length - 1 ? 1 : 0.72}
          />
        );
      })}
    </svg>
  );
}

export default function AnalyticsHistoryPage() {
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [activeType, setActiveType] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [historyItems, setHistoryItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const { user } = useAuth();

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const payload = await getAnalyticsSummary();
      setSummary(payload?.data || payload || {});
    } catch {
      setSummary(null);
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setError(null);
    try {
      const payload = await getUnifiedHistory({
        type: activeType,
        status: statusFilter,
        page,
        limit: 15,
      });
      const data = payload?.data || payload || {};
      const items = Array.isArray(data)
        ? data
        : Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.jobs)
        ? data.jobs
        : Array.isArray(data.history)
        ? data.history
        : [];
      setHistoryItems(items);
      const pag = data.pagination || payload?.pagination || {};
      setPagination({
        page: Number(pag.page || page),
        totalPages: Number(pag.totalPages || 1),
        total: Number(pag.total ?? items.length),
      });
    } catch (err) {
      setError(err.message || 'Unable to load unified history.');
      setHistoryItems([]);
    } finally {
      setHistoryLoading(false);
    }
  }, [activeType, statusFilter, page]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const totalRuns =
    summary?.totalRuns ??
    summary?.total_runs ??
    summary?.totalJobs ??
    pagination.total ??
    historyItems.length;

  const avgAtsRaw = summary?.averageAtsScore ?? summary?.avgAtsScore ?? summary?.avg_ats_score;
  const avgAtsDisplay = Number.isFinite(Number(avgAtsRaw)) && Number(avgAtsRaw) > 0
    ? Math.round(Number(avgAtsRaw))
    : '—';

  const scoreTrend =
    summary?.atsScoreTrend ||
    summary?.scoreProgression ||
    summary?.scoreTrend ||
    [];

  const missingSkills = Array.isArray(summary?.recurringMissingSkills)
    ? summary.recurringMissingSkills
    : Array.isArray(summary?.topMissingSkills)
    ? summary.topMissingSkills
    : [];

  const handleOpenJob = (job) => {
    const normalizedType = normalizeJobType(job?.type);
    const meta = JOB_TYPE_META[normalizedType] || JOB_TYPE_META.EVALUATION;
    const statusUpper = String(job?.status || '').toUpperCase();
    const isActive = statusUpper === 'ACTIVE' || statusUpper === 'WAITING';
    const targetRoute = isActive ? meta.route : meta.detailRoute || meta.route;
    navigate(targetRoute, {
      state: {
        data: job,
        jobId: isActive ? job?.jobId || job?._id : undefined,
      },
    });
  };

  return (
    <div className="flex flex-col gap-7 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-hairline pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            Dashboard &amp; Unified History
          </h1>
          <p className="text-sm font-normal text-ink-secondary mt-1 leading-[1.6]">
            Track ATS score progression, recurring skill gaps, and every audit, rewrite, comparison, and interview brief in one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <GlassButton
            variant="secondary"
            size="xs"
            onClick={() => {
              loadSummary();
              loadHistory();
            }}
          >
            <RefreshCw size={13} strokeWidth={1.7} />
            <span>Refresh</span>
          </GlassButton>
          <GlassButton as={Link} to="/evaluate" variant="primary" size="xs">
            New ATS Scorecard
          </GlassButton>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Total Runs
          </span>
          <span className="font-mono text-3xl font-semibold tabular-nums text-ink leading-none">
            {summaryLoading ? '—' : totalRuns}
          </span>
          <span className="font-mono text-[11px] text-ink-secondary">
            Across all Graph CV v2 tools
          </span>
        </div>

        <div className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Average ATS Score
          </span>
          <div className="flex items-end justify-between gap-3">
            <span className="font-mono text-3xl font-semibold tabular-nums text-ink leading-none">
              {summaryLoading ? '—' : avgAtsDisplay}
            </span>
            <ScoreSparkline points={scoreTrend} />
          </div>
          <span className="font-mono text-[11px] text-ink-secondary">
            ATS score progression
          </span>
        </div>

        <div className="glass-surface rounded-2xl p-5 flex flex-col gap-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Recurring Missing Skills
          </span>
          {missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 mt-0.5">
              {missingSkills.slice(0, 4).map((item, idx) => {
                const label =
                  typeof item === 'string'
                    ? item
                    : item?.skill || item?.name || getStoredSafeString(item);
                const count = typeof item === 'object' && item?.count != null ? ` (${item.count})` : '';
                return (
                  <span
                    key={`${label}-${idx}`}
                    className="px-2 py-0.5 rounded-md bg-warning-soft border border-warning/30 font-mono text-[10.5px] text-warning truncate max-w-full"
                  >
                    {label}
                    {count}
                  </span>
                );
              })}
            </div>
          ) : (
            <span className="text-xs text-ink-muted">Run ATS evaluations to surface recurring gaps.</span>
          )}
        </div>

        <div className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Credits Remaining
          </span>
          <span className="font-mono text-3xl font-semibold tabular-nums text-ink leading-none">
            {user?.isPro ? '∞' : user?.credits ?? 0}
          </span>
          <Link
            to="/upgrade"
            className="inline-flex items-center gap-1 font-mono text-[11px] text-brand hover:underline"
          >
            <span>{user?.isPro ? 'Pro Unlimited Active' : 'Upgrade to Pro'}</span>
            <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>

      <section className="glass-surface rounded-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-hairline glass-elevated flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveType(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-[9px] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  activeType === tab.id
                    ? 'glass-surface text-ink border border-hairline-hover'
                    : 'text-ink-secondary hover:text-ink border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="glass-input h-8 rounded-[9px] px-2.5 text-xs font-mono text-ink self-start lg:self-auto"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="ACTIVE">Active</option>
            <option value="WAITING">Waiting</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>

        {historyLoading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-xs text-ink-muted">
            <Loader2 size={16} className="animate-spin text-brand" />
            <span>Loading history...</span>
          </div>
        ) : error ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-danger">{error}</p>
            <GlassButton variant="secondary" size="xs" onClick={loadHistory}>
              Retry
            </GlassButton>
          </div>
        ) : historyItems.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-ink-secondary">No runs match this filter yet.</p>
            <GlassButton as={Link} to="/evaluate" variant="secondary" size="xs">
              Start an evaluation
            </GlassButton>
          </div>
        ) : (
          <div className="divide-y divide-hairline">
            {historyItems.map((job, idx) => {
              const typeKey = normalizeJobType(job?.type);
              const meta = JOB_TYPE_META[typeKey] || JOB_TYPE_META.EVALUATION;
              const statusKey = String(job?.status || 'COMPLETED').toUpperCase();
              const badgeCls = STATUS_BADGE_CLASSES[statusKey] || STATUS_BADGE_CLASSES.COMPLETED;
              const metricLabel = extractJobMetricLabel(job);
              const isShared = Boolean(job?.shareEnabled && job?.shareToken);
              const thumb = job?.resumeLinkUsed || job?.resumeImageUrlA || null;

              return (
                <button
                  key={job?.jobId || job?._id || idx}
                  type="button"
                  onClick={() => handleOpenJob(job)}
                  className="w-full px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.025] transition-colors duration-150 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-12 rounded-lg border border-hairline glass-input overflow-hidden flex items-center justify-center shrink-0">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt="Resume thumbnail"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                      ) : (
                        <FileText size={15} className="text-ink-muted" />
                      )}
                    </div>

                    <div className="min-w-0 flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10.5px] uppercase tracking-wider px-2 py-0.5 rounded-md border border-hairline glass-input text-ink-secondary">
                          {meta.label}
                        </span>
                        <span className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md border ${badgeCls}`}>
                          {statusKey}
                        </span>
                        {isShared && (
                          <span
                            title="Public share link enabled"
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-brand"
                          >
                            <Share2 size={11} />
                            <span>Shared</span>
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-ink truncate">
                        {job?.trackName || job?.result?.target_role || job?.result?.final_fit || meta.label}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-13 sm:pl-0">
                    <span className="font-mono text-[12px] font-medium tabular-nums text-ink">
                      {metricLabel}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-ink-muted min-w-[76px] text-right">
                      {formatRelativeTime(job?.createdAt)}
                    </span>
                    <ArrowUpRight size={14} className="text-ink-muted shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="px-5 py-3 border-t border-hairline glass-elevated flex items-center justify-between text-xs">
            <span className="font-mono tabular-nums text-ink-muted">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <GlassButton
                variant="secondary"
                size="xs"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={13} />
                <span>Previous</span>
              </GlassButton>
              <GlassButton
                variant="secondary"
                size="xs"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              >
                <span>Next</span>
                <ChevronRight size={13} />
              </GlassButton>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
