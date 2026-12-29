import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, CheckCircle2, AlertCircle, X, ArrowUpRight } from 'lucide-react';
import { useJobStream } from '../hooks/useJobStream';
import { useToast } from '../components/ui/ToastProvider';
import { useAuth } from './AuthContext';

const JobQueueContext = createContext(null);

function QueuedJobWatcher({ job, onUpdate, onDone }) {
  const isTerminal = job.status === 'COMPLETED' || job.status === 'FAILED';
  const stream = useJobStream(isTerminal ? null : job.jobId, {
    onComplete: (data) => onDone(job.jobId, 'COMPLETED', data),
    onFail: (data) => onDone(job.jobId, 'FAILED', data),
  });

  const progressKey = Array.isArray(stream.nodeProgress)
    ? stream.nodeProgress.map((s) => `${s?.id || s?.label}:${s?.status}`).join('|')
    : '';

  useEffect(() => {
    if (isTerminal) return;
    if (
      (stream.status && stream.status !== job.status) ||
      (progressKey && progressKey !== job.progressKey)
    ) {
      onUpdate(job.jobId, {
        status: stream.status || job.status,
        nodeProgress: stream.nodeProgress,
        progressKey,
        result: stream.result ?? job.result,
        error: stream.error ?? job.error,
      });
    }
  }, [
    isTerminal,
    stream.status,
    stream.nodeProgress,
    stream.result,
    stream.error,
    progressKey,
    job.jobId,
    job.status,
    job.progressKey,
    job.result,
    job.error,
    onUpdate,
  ]);

  return null;
}

export function JobQueueProvider({ children }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    if (!user) setJobs([]);
  }, [user]);

  const enqueueJob = useCallback(({ jobId, type, label, mode = '', resumeId = '', resumeName = '', route = '/history' }) => {
    if (!jobId) return;
    setJobs((prev) => {
      if (prev.some((item) => item.jobId === jobId)) return prev;
      return [
        {
          jobId,
          type,
          label: label || 'Background Job',
          mode,
          resumeId,
          resumeName,
          route,
          status: 'QUEUED',
          nodeProgress: [],
          progressKey: '',
          result: null,
          error: null,
          createdAt: Date.now(),
        },
        ...prev,
      ].slice(0, 16);
    });
  }, []);

  const updateJob = useCallback((jobId, patch) => {
    setJobs((prev) =>
      prev.map((item) => (item.jobId === jobId ? { ...item, ...patch } : item))
    );
  }, []);

  const handleJobDone = useCallback(
    (jobId, status, data) => {
      setJobs((prev) => {
        const target = prev.find((item) => item.jobId === jobId);
        if (target) {
          if (status === 'COMPLETED') {
            toast({
              title: `${target.label} ready`,
              description: target.resumeName ? `Finished for ${target.resumeName}.` : undefined,
              tone: 'success',
            });
          } else {
            toast({
              title: `${target.label} failed`,
              description: data?.error || target.resumeName || 'Please try again.',
              tone: 'error',
            });
          }
          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('graphcv:job-finished', {
                detail: { jobId, status, data, job: target },
              })
            );
          }
        }
        return prev.map((item) =>
          item.jobId === jobId
            ? {
                ...item,
                status,
                result: data?.result ?? item.result,
                error: data?.error ?? item.error,
              }
            : item
        );
      });
    },
    [toast]
  );

  const dismissJob = useCallback((jobId) => {
    setJobs((prev) => prev.filter((item) => item.jobId !== jobId));
  }, []);

  const clearFinished = useCallback(() => {
    setJobs((prev) => prev.filter((item) => item.status !== 'COMPLETED' && item.status !== 'FAILED'));
  }, []);

  const activeCount = jobs.filter((j) => j.status !== 'COMPLETED' && j.status !== 'FAILED').length;

  return (
    <JobQueueContext.Provider
      value={{
        jobs,
        activeCount,
        enqueueJob,
        dismissJob,
        clearFinished,
      }}
    >
      {jobs
        .filter((j) => j.status !== 'COMPLETED' && j.status !== 'FAILED')
        .map((job) => (
          <QueuedJobWatcher
            key={job.jobId}
            job={job}
            onUpdate={updateJob}
            onDone={handleJobDone}
          />
        ))}
      {children}
    </JobQueueContext.Provider>
  );
}

export function ActiveJobsBar() {
  const ctx = useContext(JobQueueContext);
  if (!ctx || ctx.jobs.length === 0) return null;

  const { jobs, activeCount, dismissJob, clearFinished } = ctx;
  const visible = jobs.slice(0, 4);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18 }}
        className="mb-5 rounded-xl bg-[#111614] border border-white/[0.08] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#8E9994] mr-1">
            {activeCount > 0 ? `${activeCount} Running` : 'Recent Jobs'}
          </span>
          {visible.map((job) => {
            const done = job.status === 'COMPLETED';
            const failed = job.status === 'FAILED';
            const tone = done
              ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
              : failed
              ? 'bg-rose-500/12 border-rose-500/30 text-rose-400'
              : 'bg-[#070A09] border-white/[0.1] text-[#EDEDED]';

            return (
              <div
                key={job.jobId}
                className={`inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-lg border font-mono text-[10.5px] ${tone}`}
              >
                {done ? (
                  <CheckCircle2 size={11} strokeWidth={2.2} />
                ) : failed ? (
                  <AlertCircle size={11} strokeWidth={2.2} />
                ) : (
                  <Loader2 size={11} strokeWidth={2} className="animate-spin text-[#3ECF8E]" />
                )}
                <Link to={job.route} className="inline-flex items-center gap-1 hover:underline max-w-[180px] truncate">
                  <span className="truncate">{job.label}</span>
                  {job.resumeName && <span className="text-[#8E9994] truncate">· {job.resumeName}</span>}
                  {done && <ArrowUpRight size={10} strokeWidth={2} className="shrink-0" />}
                </Link>
                {(done || failed) && (
                  <button
                    type="button"
                    aria-label={`Dismiss ${job.label}`}
                    onClick={() => dismissJob(job.jobId)}
                    className="ml-0.5 text-[#5C6963] hover:text-[#EDEDED] cursor-pointer"
                  >
                    <X size={10} strokeWidth={2.2} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {activeCount === 0 && (
          <button
            type="button"
            onClick={clearFinished}
            className="font-mono text-[10.5px] text-[#5C6963] hover:text-[#EDEDED] cursor-pointer"
          >
            Clear
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export function useJobQueue() {
  const ctx = useContext(JobQueueContext);
  if (!ctx) {
    return {
      jobs: [],
      activeCount: 0,
      enqueueJob: () => {},
      dismissJob: () => {},
      clearFinished: () => {},
    };
  }
  return ctx;
}
