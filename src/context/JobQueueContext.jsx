import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { toolsApi } from '../services/api';
import { useJobStream } from '../hooks/useJobStream';
import { useToast } from '../components/ui/ToastProvider';
import { formatJobErrorMessage, sanitizeStageMessage } from '../lib/formatters';
import {
  buildJobRoute,
  extractActiveJobsList,
  extractJobPayload,
  formatCompletionToastTitle,
  getJobCompositeKey,
  getJobId,
  getJobTypeMeta,
  isTerminalFailure,
  isTerminalStatus,
  isTerminalSuccess,
  toCanonicalJobStatus,
} from '../lib/jobStatus';
import { useAuth } from './AuthContext';

const ACTIVE_POLL_INTERVAL_MS = 3000;
const STALE_NOT_FOUND_MS = 10000;
const MAX_FINISHED_JOBS = 24;

const JobQueueContext = createContext(null);

function normalizeJobRecord(raw, existing = null) {
  const data = extractJobPayload(raw) || {};
  const jobId = getJobId(data) || existing?.jobId || '';
  if (!jobId) return null;

  const rawType = data.type || existing?.type || '';
  const rawMode = data.mode || data.inputMeta?.mode || existing?.mode || '';
  const meta = getJobTypeMeta(rawType, rawMode);
  const rawStatus = data.status || existing?.status || 'QUEUED';
  const status = toCanonicalJobStatus(rawStatus) || 'QUEUED';
  const resumeId = String(data.resumeId || data.inputMeta?.resumeId || existing?.resumeId || '').trim();
  const resumeName = String(
    data.resumeName || data.inputMeta?.resumeName || existing?.resumeName || ''
  ).trim();
  const rawStage = data.stageMessage || data.message || data.stage || existing?.stageMessage || '';
  const stageMessage = rawStage ? sanitizeStageMessage(rawStage, existing?.stageMessage || '') : '';
  const createdRaw = data.createdAt || existing?.createdAt || Date.now();
  const createdMs = typeof createdRaw === 'number' ? createdRaw : new Date(createdRaw).getTime();

  return {
    ...(existing || {}),
    jobId,
    type: meta.type,
    label: existing?.label || meta.label,
    mode: meta.mode,
    resumeId,
    resumeName,
    route: existing?.route || meta.route,
    retryPayload: existing?.retryPayload ?? null,
    status,
    nodeProgress: Array.isArray(data.nodeProgress)
      ? data.nodeProgress
      : existing?.nodeProgress || [],
    progressKey: existing?.progressKey || '',
    stageMessage,
    isRetrying: status === 'RETRYING' ? true : Boolean(data.isRetrying),
    result: data.result !== undefined && data.result !== null ? data.result : existing?.result ?? null,
    error: data.error !== undefined && data.error !== null ? data.error : existing?.error ?? null,
    metrics: data.metrics || existing?.metrics || null,
    createdAt: Number.isFinite(createdMs) ? createdMs : Date.now(),
  };
}

function QueuedJobWatcher({ job, onUpdate, onDone }) {
  const isTerminal = isTerminalStatus(job.status);
  const stream = useJobStream(isTerminal ? null : job.jobId, {
    onComplete: (data) => onDone(job.jobId, 'COMPLETED', data),
    onFail: (data) => onDone(job.jobId, 'FAILED', data),
  });

  const progressKey = Array.isArray(stream.nodeProgress)
    ? stream.nodeProgress.map((s) => `${s?.id || s?.label}:${s?.status}`).join('|')
    : '';

  useEffect(() => {
    if (isTerminal) return;
    if (stream.status && isTerminalStatus(stream.status)) return;
    if (
      (stream.status && stream.status !== job.status) ||
      (progressKey && progressKey !== job.progressKey) ||
      (stream.stageMessage && stream.stageMessage !== job.stageMessage) ||
      stream.isRetrying !== Boolean(job.isRetrying)
    ) {
      onUpdate(job.jobId, {
        status: stream.status || job.status,
        nodeProgress: stream.nodeProgress,
        progressKey,
        stageMessage: stream.stageMessage || job.stageMessage,
        isRetrying: Boolean(stream.isRetrying),
        result: stream.result ?? job.result,
        error: stream.error ?? job.error,
      });
    }
  }, [
    isTerminal,
    stream.status,
    stream.nodeProgress,
    stream.stageMessage,
    stream.isRetrying,
    stream.result,
    stream.error,
    progressKey,
    job.jobId,
    job.status,
    job.progressKey,
    job.stageMessage,
    job.isRetrying,
    job.result,
    job.error,
    onUpdate,
  ]);

  return null;
}

export function JobQueueProvider({ children }) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [activeJobs, setActiveJobs] = useState([]);
  const [finishedJobs, setFinishedJobs] = useState([]);
  const [completedJobResults, setCompletedJobResults] = useState({});

  const activeJobsRef = useRef([]);
  const finishedJobsRef = useRef([]);
  const completedResultsRef = useRef({});
  const finalizedJobIdsRef = useRef(new Set());
  const toastedJobIdsRef = useRef(new Set());
  const finalizingInFlightRef = useRef(new Set());
  const syncInFlightRef = useRef(false);
  const userRef = useRef(user);

  useEffect(() => {
    activeJobsRef.current = activeJobs;
  }, [activeJobs]);

  useEffect(() => {
    finishedJobsRef.current = finishedJobs;
  }, [finishedJobs]);

  useEffect(() => {
    completedResultsRef.current = completedJobResults;
  }, [completedJobResults]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!user) {
      activeJobsRef.current = [];
      finishedJobsRef.current = [];
      completedResultsRef.current = {};
      finalizedJobIdsRef.current.clear();
      toastedJobIdsRef.current.clear();
      finalizingInFlightRef.current.clear();
      setActiveJobs([]);
      setFinishedJobs([]);
      setCompletedJobResults({});
    }
  }, [user]);

  const upsertCompletedRecord = useCallback((record) => {
    if (!record?.jobId) return;
    const compositeKey = getJobCompositeKey(record.type, record.resumeId);
    setCompletedJobResults((prev) => {
      const next = { ...prev, [record.jobId]: record };
      if (compositeKey) {
        next[compositeKey] = record;
      }
      return next;
    });
    setFinishedJobs((prev) => {
      const without = prev.filter((item) => item.jobId !== record.jobId);
      return [record, ...without]
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, MAX_FINISHED_JOBS);
    });
  }, []);

  const finalizeJob = useCallback(
    async (jobId, rawStatus, rawData = null, { notify = true } = {}) => {
      const cleanId = String(jobId || '').trim();
      if (!cleanId) return null;

      const canonicalStatus = toCanonicalJobStatus(rawStatus);
      if (!isTerminalStatus(canonicalStatus)) return null;

      const existingActive = activeJobsRef.current.find((item) => item.jobId === cleanId);
      const existingFinished =
        finishedJobsRef.current.find((item) => item.jobId === cleanId) ||
        completedResultsRef.current[cleanId] ||
        null;
      const baseRecord = existingActive || existingFinished;

      const alreadyFinalized = finalizedJobIdsRef.current.has(cleanId);
      let payload = extractJobPayload(rawData);
      const hasResult = payload?.result !== undefined && payload?.result !== null;

      if (
        isTerminalSuccess(canonicalStatus) &&
        !hasResult &&
        !existingFinished?.result &&
        !finalizingInFlightRef.current.has(cleanId)
      ) {
        finalizingInFlightRef.current.add(cleanId);
        try {
          const fetched = await toolsApi.getJob(cleanId);
          const fetchedPayload = extractJobPayload(fetched);
          if (fetchedPayload) {
            payload = { ...(payload || {}), ...fetchedPayload };
          }
        } catch (err) {
          if (err?.isAuthExpired) {
            finalizingInFlightRef.current.delete(cleanId);
            return null;
          }
        } finally {
          finalizingInFlightRef.current.delete(cleanId);
        }
      }

      if (!userRef.current) return null;

      const merged = normalizeJobRecord(
        {
          ...(payload || {}),
          jobId: cleanId,
          status: canonicalStatus,
        },
        baseRecord
      );
      if (!merged) return null;

      if (isTerminalFailure(canonicalStatus)) {
        merged.error = formatJobErrorMessage(merged.error || payload?.error, merged.type);
      }
      merged.isRetrying = false;
      merged.finishedAt = merged.finishedAt || Date.now();

      finalizedJobIdsRef.current.add(cleanId);

      setActiveJobs((prev) => prev.filter((item) => item.jobId !== cleanId));
      upsertCompletedRecord(merged);

      if (!alreadyFinalized && notify && !toastedJobIdsRef.current.has(cleanId)) {
        toastedJobIdsRef.current.add(cleanId);
        if (isTerminalSuccess(canonicalStatus)) {
          toast({
            title: formatCompletionToastTitle(merged, canonicalStatus),
            tone: 'success',
          });
        } else {
          toast({
            title: formatCompletionToastTitle(merged, canonicalStatus),
            description: merged.error,
            tone: 'error',
          });
        }
      }

      if (!alreadyFinalized && typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('graphcv:job-finished', {
            detail: {
              jobId: cleanId,
              status: canonicalStatus,
              data: merged,
              job: merged,
            },
          })
        );
      }

      return merged;
    },
    [toast, upsertCompletedRecord]
  );

  const enqueueJob = useCallback(
    ({ jobId, type, label, mode = '', resumeId = '', resumeName = '', route = '/history', retryPayload = null }) => {
      const cleanId = String(jobId || '').trim();
      if (!cleanId) return;
      finalizedJobIdsRef.current.delete(cleanId);
      const record = normalizeJobRecord({
        jobId: cleanId,
        type,
        label: label || 'Background Job',
        mode,
        resumeId,
        resumeName,
        route,
        status: 'QUEUED',
        createdAt: Date.now(),
      }, { label, route, retryPayload });
      if (!record) return;

      setActiveJobs((prev) => {
        if (prev.some((item) => item.jobId === cleanId)) return prev;
        return [record, ...prev];
      });
    },
    []
  );

  const updateJob = useCallback((jobId, patch) => {
    setActiveJobs((prev) =>
      prev.map((item) => (item.jobId === jobId ? { ...item, ...patch } : item))
    );
  }, []);

  const handleJobDone = useCallback(
    (jobId, status, data) => {
      finalizeJob(jobId, status, data, { notify: true });
    },
    [finalizeJob]
  );

  const checkJobNow = useCallback(
    async (jobId, { notifyIfActive = true } = {}) => {
      const cleanId = String(jobId || '').trim();
      if (!cleanId || !userRef.current) return null;

      const wasActive = activeJobsRef.current.some((item) => item.jobId === cleanId);
      try {
        const raw = await toolsApi.getJob(cleanId);
        if (!userRef.current) return null;
        const payload = extractJobPayload(raw);
        if (!payload) return null;

        const canonicalStatus = toCanonicalJobStatus(payload.status);
        if (isTerminalStatus(canonicalStatus)) {
          return finalizeJob(cleanId, canonicalStatus, payload, {
            notify: wasActive && notifyIfActive,
          });
        }

        if (!finalizedJobIdsRef.current.has(cleanId)) {
          const existing = activeJobsRef.current.find((item) => item.jobId === cleanId);
          const updated = normalizeJobRecord({ ...payload, jobId: cleanId }, existing);
          if (updated) {
            setActiveJobs((prev) => {
              const idx = prev.findIndex((item) => item.jobId === cleanId);
              if (idx === -1) return [updated, ...prev];
              const next = [...prev];
              next[idx] = { ...next[idx], ...updated };
              return next;
            });
            return updated;
          }
        }
        return null;
      } catch (err) {
        if (err?.isAuthExpired) return null;
        if (err?.status === 404) {
          const existing = activeJobsRef.current.find((item) => item.jobId === cleanId);
          const ageMs = existing ? Date.now() - (existing.createdAt || 0) : STALE_NOT_FOUND_MS + 1;
          if (existing && ageMs >= STALE_NOT_FOUND_MS) {
            setActiveJobs((prev) => prev.filter((item) => item.jobId !== cleanId));
          }
        }
        return null;
      }
    },
    [finalizeJob]
  );

  const syncActiveJobs = useCallback(async () => {
    if (!userRef.current || syncInFlightRef.current) return;
    syncInFlightRef.current = true;
    try {
      const payload = await toolsApi.getActiveJobs();
      if (!userRef.current) return;

      const serverList = extractActiveJobsList(payload);
      const serverActiveIds = new Set();
      const serverActiveRecords = [];

      serverList.forEach((entry) => {
        const id = getJobId(entry);
        if (!id) return;
        const canonicalStatus = toCanonicalJobStatus(entry?.status);
        if (isTerminalStatus(canonicalStatus)) {
          const wasActive = activeJobsRef.current.some((item) => item.jobId === id);
          finalizeJob(id, canonicalStatus, entry, { notify: wasActive });
          return;
        }
        if (finalizedJobIdsRef.current.has(id)) return;
        serverActiveIds.add(id);
        const existing = activeJobsRef.current.find((item) => item.jobId === id);
        const normalized = normalizeJobRecord(entry, existing);
        if (normalized) {
          serverActiveRecords.push(normalized);
        }
      });

      const currentLocal = activeJobsRef.current;
      const missingLocally = currentLocal.filter(
        (item) => !serverActiveIds.has(item.jobId) && !finalizedJobIdsRef.current.has(item.jobId)
      );

      setActiveJobs((prev) => {
        const byId = new Map();
        serverActiveRecords.forEach((rec) => {
          const prevRec = prev.find((item) => item.jobId === rec.jobId);
          byId.set(rec.jobId, prevRec ? { ...prevRec, ...rec } : rec);
        });
        prev.forEach((item) => {
          if (!byId.has(item.jobId) && !finalizedJobIdsRef.current.has(item.jobId)) {
            byId.set(item.jobId, item);
          }
        });
        return Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      });

      if (missingLocally.length > 0) {
        await Promise.all(
          missingLocally.map((job) => checkJobNow(job.jobId, { notifyIfActive: true }))
        );
      }
    } catch {
      const currentLocal = activeJobsRef.current;
      if (currentLocal.length > 0) {
        await Promise.all(
          currentLocal.map((job) => checkJobNow(job.jobId, { notifyIfActive: true }))
        );
      }
    } finally {
      syncInFlightRef.current = false;
    }
  }, [checkJobNow, finalizeJob]);

  const reconcileJobs = useCallback(
    (list) => {
      if (!Array.isArray(list) || list.length === 0) return;
      list.forEach((entry) => {
        const id = getJobId(entry);
        if (!id) return;
        const canonicalStatus = toCanonicalJobStatus(entry?.status);
        if (!isTerminalStatus(canonicalStatus)) return;
        const wasActive = activeJobsRef.current.some((item) => item.jobId === id);
        if (wasActive) {
          finalizeJob(id, canonicalStatus, entry, { notify: true });
        } else if (!completedResultsRef.current[id] && entry?.result) {
          const normalized = normalizeJobRecord({ ...entry, status: canonicalStatus });
          if (normalized) {
            finalizedJobIdsRef.current.add(id);
            upsertCompletedRecord(normalized);
          }
        }
      });
    },
    [finalizeJob, upsertCompletedRecord]
  );

  useEffect(() => {
    if (!user) return;
    syncActiveJobs();
  }, [user, syncActiveJobs]);

  useEffect(() => {
    if (!user || activeJobs.length === 0) return undefined;
    const timer = setInterval(() => {
      syncActiveJobs();
    }, ACTIVE_POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [user, activeJobs.length, syncActiveJobs]);

  const dismissJob = useCallback((jobId) => {
    setActiveJobs((prev) => prev.filter((item) => item.jobId !== jobId));
    setFinishedJobs((prev) => prev.filter((item) => item.jobId !== jobId));
  }, []);

  const clearFinished = useCallback(() => {
    setFinishedJobs([]);
  }, []);

  const jobs = useMemo(() => {
    const map = new Map();
    activeJobs.forEach((job) => map.set(job.jobId, job));
    finishedJobs.forEach((job) => {
      if (!map.has(job.jobId)) {
        map.set(job.jobId, job);
      }
    });
    return Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [activeJobs, finishedJobs]);

  const activeCount = activeJobs.length;

  return (
    <JobQueueContext.Provider
      value={{
        jobs,
        activeJobs,
        finishedJobs,
        completedJobResults,
        activeCount,
        enqueueJob,
        checkJobNow,
        syncActiveJobs,
        reconcileJobs,
        dismissJob,
        clearFinished,
      }}
    >
      {activeJobs.map((job) => (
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
  if (!ctx || ctx.activeJobs.length === 0) return null;

  const { activeJobs, activeCount, checkJobNow } = ctx;
  const visible = activeJobs.slice(0, 6);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18 }}
        data-testid="active-jobs-bar"
        className="border-b border-white/[0.07] bg-[#111614] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#8E9994] mr-1 tabular-nums">
            {activeCount} running
          </span>
          {visible.map((job) => (
            <Link
              key={job.jobId}
              to={buildJobRoute(job.route, job.jobId)}
              onClick={() => checkJobNow(job.jobId)}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border border-white/[0.08] bg-white/[0.025] hover:border-[#3ECF8E]/40 text-[#EDEDED] font-mono text-[11px] tracking-[0.03em] max-w-[220px] truncate cursor-pointer transition-colors"
            >
              <Loader2 size={11} strokeWidth={2} className="animate-spin text-[#3ECF8E] shrink-0" />
              <span className="truncate">{job.label}</span>
              {job.resumeName && (
                <span className="text-[#8E9994] truncate">· {job.resumeName}</span>
              )}
            </Link>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export function useJobQueue() {
  const ctx = useContext(JobQueueContext);
  if (!ctx) {
    return {
      jobs: [],
      activeJobs: [],
      finishedJobs: [],
      completedJobResults: {},
      activeCount: 0,
      enqueueJob: () => {},
      checkJobNow: async () => null,
      syncActiveJobs: async () => {},
      reconcileJobs: () => {},
      dismissJob: () => {},
      clearFinished: () => {},
    };
  }
  return ctx;
}
