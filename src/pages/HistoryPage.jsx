import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  History as HistoryIcon,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { toolsApi } from '../services/api';
import { useJobStream } from '../hooks/useJobStream';
import { useJobQueue } from '../context/JobQueueContext';
import { useToast } from '../components/ui/ToastProvider';
import {
  getHistoryBadge,
  getHistoryMetric,
  formatRelativeTime,
} from '../lib/formatters';
import {
  isTerminalFailure,
  isTerminalStatus,
  isTerminalSuccess,
  normalizeStatus,
  toCanonicalJobStatus,
} from '../lib/jobStatus';
import SegmentedControl from '../components/ui/SegmentedControl';
import LiveAgentPipeline from '../components/ui/LiveAgentPipeline';
import { HistoryListSkeleton } from '../components/ui/Skeleton';
import { AtsReportView } from './AtsEvaluatorPage';
import { EnhancerReportView } from './EnhancerPage';
import { RoastReportView } from './RoasterPage';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'ats-evaluation', label: 'ATS Score' },
  { value: 'ats-enhancement', label: 'Enhancer' },
  { value: 'roast', label: 'Roasts' },
];

const PAGE_LIMIT = 12;

function getStatusPillClass(status) {
  if (isTerminalSuccess(status)) return 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]';
  const normalized = normalizeStatus(status);
  if (normalized === 'active' || normalized === 'running' || normalized === 'processing') {
    return 'bg-amber-500/15 border-amber-500/30 text-amber-400';
  }
  if (isTerminalFailure(status)) return 'bg-rose-500/15 border-rose-500/30 text-rose-400';
  return 'bg-white/[0.04] border-white/[0.08] text-[#8E9994]';
}

function JobDetailDrawer({ job, onClose, onJobUpdated }) {
  const initialStatus = toCanonicalJobStatus(job?.status);
  const isInFlight = Boolean(job && !isTerminalStatus(initialStatus));
  const activeJobId = isInFlight ? job?.jobId || job?._id || job?.id : null;

  const stream = useJobStream(activeJobId, {
    onComplete: (data) => {
      if (onJobUpdated) {
        onJobUpdated({
          ...job,
          status: 'COMPLETED',
          result: data?.result ?? job?.result,
          metrics: data?.metrics ?? job?.metrics,
        });
      }
    },
    onFail: (data) => {
      if (onJobUpdated) {
        onJobUpdated({
          ...job,
          status: 'FAILED',
          error: data?.error || 'Job failed',
        });
      }
    },
  });

  if (!job) return null;

  const resolvedStatus = stream.status || initialStatus || 'COMPLETED';
  const resolvedResult = stream.result || job.result;
  const resolvedError = stream.error || job.error;
  const badge = getHistoryBadge(job);
  const type = String(job.type || '').toLowerCase();
  const mode = String(job.mode || job.inputMeta?.mode || 'normal').toLowerCase();
  const resumeId = job.resumeId || job.inputMeta?.resumeId || '';
  const resumeName = job.inputMeta?.resumeName || job.resumeName || 'Untitled Resume';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <motion.div
        initial={{ x: 32, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 32, opacity: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl h-full bg-[#0D1210] border-l border-white/[0.08] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4 shrink-0">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#18201D] border border-white/[0.08] text-[#EDEDED]">
                {badge.label}
              </span>
              <span className={`font-mono text-[10.5px] uppercase px-2 py-0.5 rounded-md border ${getStatusPillClass(resolvedStatus)}`}>
                {resolvedStatus}
              </span>
              <span className="font-mono text-[11px] text-[#5C6963] tabular-nums">
                {formatRelativeTime(job.createdAt || job.updatedAt)}
              </span>
            </div>
            <h2 className="text-base font-medium text-[#EDEDED] truncate">
              {resumeName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail view"
            className="w-9 h-9 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 text-[#8E9994] hover:text-[#EDEDED] inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.65} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!isTerminalStatus(resolvedStatus) ? (
            <div className="flex flex-col gap-4">
              <LiveAgentPipeline
                title="Live Run Progress"
                status={resolvedStatus}
                steps={stream.nodeProgress}
                metrics={stream.metrics}
                elapsedMs={stream.elapsedMs}
                transport={stream.transport}
              />
              <div className="glass-card rounded-2xl p-6 text-center text-xs text-[#8E9994]">
                Live progress attached. This report will render automatically when complete.
              </div>
            </div>
          ) : isTerminalFailure(resolvedStatus) ? (
            <div className="glass-card rounded-2xl p-6 border-rose-500/30 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" strokeWidth={1.65} />
              <div>
                <h3 className="text-sm font-medium text-[#EDEDED]">Run failed</h3>
                <p className="text-xs text-[#8E9994] mt-1">{resolvedError || 'No error message recorded.'}</p>
              </div>
            </div>
          ) : type.includes('eval') ? (
            <AtsReportView result={resolvedResult} resumeId={resumeId} />
          ) : type.includes('enhance') ? (
            <EnhancerReportView result={resolvedResult} mode={mode} resumeId={resumeId} />
          ) : type.includes('roast') ? (
            <RoastReportView result={resolvedResult} resumeId={resumeId} />
          ) : (
            <div className="glass-card rounded-2xl p-5">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963] block mb-3">
                Raw Result
              </span>
              <pre className="font-mono text-xs text-[#8E9994] whitespace-pre-wrap break-words bg-[#070A09] border border-white/[0.06] rounded-xl p-4">
                {JSON.stringify(resolvedResult || job, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function HistoryPage() {
  const { toast } = useToast();
  const { reconcileJobs } = useJobQueue();

  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await toolsApi.getHistory({
        type: filter === 'all' ? undefined : filter,
        page,
        limit: PAGE_LIMIT,
      });
      const list = Array.isArray(data)
        ? data
        : data?.items || data?.jobs || data?.history || [];
      setItems(list);
      reconcileJobs(list);
      const pagination = data?.pagination || {};
      const resolvedTotal = Number(pagination.total ?? data?.total ?? list.length);
      const resolvedPages = Number(
        pagination.totalPages ?? data?.totalPages ?? Math.max(1, Math.ceil(resolvedTotal / PAGE_LIMIT))
      );
      setTotalCount(resolvedTotal);
      setTotalPages(Math.max(1, resolvedPages));
    } catch (err) {
      if (err?.isAuthExpired) return;
      setError(err.message || 'Failed to load run history');
      toast({ title: 'Failed to load run history', description: err.message, tone: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filter, page, toast, reconcileJobs]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const handleJobUpdated = useCallback(
    (updated) => {
      const id = updated?.jobId || updated?._id || updated?.id;
      setSelectedJob((prev) => {
        const prevId = prev?.jobId || prev?._id || prev?.id;
        return prevId === id ? updated : prev;
      });
      setItems((prev) =>
        prev.map((row) => {
          const rowId = row?.jobId || row?._id || row?.id;
          return rowId === id ? updated : row;
        })
      );
      if (isTerminalStatus(updated?.status)) {
        reconcileJobs([updated]);
      }
    },
    [reconcileJobs]
  );

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#5C6963]">
            Execution Log
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#EDEDED]">
            History
          </h1>
          <p className="text-sm text-[#8E9994]">
            Inspect completed ATS audits, bullet enhancements, and roasts — or attach live to active jobs.
          </p>
        </div>

        <SegmentedControl
          options={FILTER_OPTIONS}
          value={filter}
          onChange={handleFilterChange}
          layoutId="history-filter-tabs"
        />
      </div>

      {error && (
        <div className="glass-card rounded-2xl p-4 border-rose-500/30 flex items-center gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.65} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <HistoryListSkeleton />
      ) : items.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center flex flex-col items-center">
          <div className="w-11 h-11 rounded-xl bg-[#18201D] border border-white/[0.08] flex items-center justify-center mb-3">
            <HistoryIcon className="w-5 h-5 text-[#5C6963]" strokeWidth={1.65} />
          </div>
          <h2 className="text-sm font-medium text-[#EDEDED]">No runs found</h2>
          <p className="text-xs text-[#5C6963] mt-1 max-w-xs">
            Run an ATS Score, Enhancer, or Resume Roast to see full reports logged here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {items.map((job) => {
            const id = job.jobId || job._id || job.id;
            const badge = getHistoryBadge(job);
            const metric = getHistoryMetric(job);
            const status = toCanonicalJobStatus(job.status) || 'COMPLETED';
            const thumb = job.inputMeta?.resumeThumbnail || job.inputMeta?.resumeImageUrl || '';
            const resumeName = job.inputMeta?.resumeName || job.resumeName || 'Untitled Resume';

            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedJob(job)}
                className="w-full text-left glass-card rounded-2xl p-4 hover:border-[#3ECF8E]/30 transition-colors flex flex-wrap sm:flex-nowrap items-center gap-4 cursor-pointer"
              >
                <div className="w-11 h-14 rounded-lg border border-white/[0.08] bg-[#070A09] overflow-hidden shrink-0 flex items-center justify-center">
                  {thumb ? (
                    <img src={thumb} alt={resumeName} className="w-full h-full object-cover" />
                  ) : (
                    <FileText className="w-4 h-4 text-[#5C6963]" strokeWidth={1.65} />
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-[#EDEDED] truncate">
                      {resumeName}
                    </span>
                    <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-[#18201D] border border-white/[0.08] text-[#8E9994]">
                      {badge.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#5C6963] font-mono">
                    <Clock className="w-3 h-3" strokeWidth={1.65} />
                    <span>{formatRelativeTime(job.createdAt || job.updatedAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 ml-auto">
                  <span className="font-mono text-xs font-medium text-[#EDEDED] tabular-nums">
                    {metric}
                  </span>
                  <span className={`font-mono text-[10px] uppercase px-2 py-0.5 rounded-md border ${getStatusPillClass(status)}`}>
                    {status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="font-mono text-xs text-[#5C6963] tabular-nums">
            Page {page} of {totalPages} · {totalCount} runs
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-9 px-3 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 disabled:opacity-40 text-xs text-[#EDEDED] inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.65} />
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-9 px-3 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 disabled:opacity-40 text-xs text-[#EDEDED] inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.65} />
            </button>
          </div>
        </div>
      )}

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedJob && (
              <JobDetailDrawer
                job={selectedJob}
                onClose={() => setSelectedJob(null)}
                onJobUpdated={handleJobUpdated}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
