import { useState, useEffect, useRef, useCallback } from 'react';
import { toolsApi, isAuthExpirySignal, triggerAuthExpiry } from '../services/api';

const TERMINAL_STATUSES = new Set(['COMPLETED', 'FAILED']);
const activeStreamCleanups = new Set();

export function closeAllJobStreams() {
  activeStreamCleanups.forEach((cleanup) => {
    try {
      cleanup();
    } catch {
      void 0;
    }
  });
  activeStreamCleanups.clear();
}

export function useJobStream(jobId, { onComplete, onFail } = {}) {
  const [status, setStatus] = useState(null);
  const [nodeProgress, setNodeProgress] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [transport, setTransport] = useState('sse');
  const [jobData, setJobData] = useState(null);

  const onCompleteRef = useRef(onComplete);
  const onFailRef = useRef(onFail);
  const finalizedRef = useRef(false);
  const startRef = useRef(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onFailRef.current = onFail;
  }, [onComplete, onFail]);

  const reset = useCallback(() => {
    setStatus(null);
    setNodeProgress([]);
    setMetrics(null);
    setResult(null);
    setError(null);
    setElapsedMs(0);
    setTransport('sse');
    setJobData(null);
    finalizedRef.current = false;
    startRef.current = null;
  }, []);

  useEffect(() => {
    if (!jobId) {
      reset();
      return undefined;
    }

    let cancelled = false;
    let source = null;
    let pollTimer = null;
    let clockTimer = null;

    finalizedRef.current = false;
    startRef.current = Date.now();
    setStatus('WAITING');
    setNodeProgress([]);
    setMetrics(null);
    setResult(null);
    setError(null);
    setElapsedMs(0);
    setTransport('sse');

    const stopTimers = () => {
      if (source) {
        source.close();
        source = null;
      }
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (clockTimer) {
        clearInterval(clockTimer);
        clockTimer = null;
      }
    };

    const forceClose = () => {
      cancelled = true;
      finalizedRef.current = true;
      stopTimers();
    };

    activeStreamCleanups.add(forceClose);

    clockTimer = setInterval(() => {
      if (!cancelled && !finalizedRef.current && startRef.current) {
        setElapsedMs(Date.now() - startRef.current);
      }
    }, 100);

    const applyPayload = (raw) => {
      if (cancelled || !raw) return;
      const data = raw.data && typeof raw.data === 'object' ? raw.data : raw;
      const nextStatus = data.status ? String(data.status).toUpperCase() : null;
      const rawErr = data.error || data.result?.error || '';
      const rawCode = data.code || data.result?.code || '';

      if (isAuthExpirySignal(data.statusCode, rawErr, rawCode)) {
        forceClose();
        triggerAuthExpiry();
        return;
      }

      if (nextStatus) setStatus(nextStatus);
      if (Array.isArray(data.nodeProgress)) {
        setNodeProgress(data.nodeProgress);
      } else if (data.node || data.nodeId || data.label) {
        const key = data.node || data.nodeId || data.label;
        setNodeProgress((prev) => {
          const idx = prev.findIndex((item) => (item.node || item.nodeId || item.label) === key);
          if (idx === -1) return [...prev, data];
          const next = [...prev];
          next[idx] = { ...next[idx], ...data };
          return next;
        });
      }

      if (data.metrics) setMetrics(data.metrics);
      if (data.result !== undefined) setResult(data.result);
      if (rawErr) setError(rawErr);
      setJobData((prev) => ({ ...(prev || {}), ...data }));

      if (nextStatus && TERMINAL_STATUSES.has(nextStatus) && !finalizedRef.current) {
        finalizedRef.current = true;
        if (startRef.current) {
          setElapsedMs(data.metrics?.totalDurationMs || Date.now() - startRef.current);
        }
        stopTimers();
        if (nextStatus === 'COMPLETED' && onCompleteRef.current) {
          onCompleteRef.current(data);
        } else if (nextStatus === 'FAILED' && onFailRef.current) {
          onFailRef.current(data);
        }
      }
    };

    const startPolling = () => {
      if (cancelled || pollTimer || finalizedRef.current) return;
      setTransport('polling');

      const pollOnce = async () => {
        if (cancelled || finalizedRef.current) return;
        try {
          const payload = await toolsApi.getJob(jobId);
          applyPayload(payload);
        } catch (err) {
          if (err?.isAuthExpired || isAuthExpirySignal(err?.status, err?.message, err?.code)) {
            forceClose();
            triggerAuthExpiry();
            return;
          }
          if (!cancelled && err.status === 404) {
            finalizedRef.current = true;
            setError(err.message || 'Job not found');
            setStatus('FAILED');
            stopTimers();
          }
        }
      };

      pollOnce();
      pollTimer = setInterval(pollOnce, 2500);
    };

    const handleMessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        applyPayload(parsed);
      } catch {
        return;
      }
    };

    if (typeof EventSource !== 'undefined') {
      try {
        source = new EventSource(toolsApi.getJobStreamUrl(jobId), { withCredentials: true });
        source.onmessage = handleMessage;
        source.addEventListener('snapshot', handleMessage);
        source.addEventListener('node', handleMessage);
        source.addEventListener('progress', handleMessage);
        source.addEventListener('complete', handleMessage);
        source.addEventListener('failed', handleMessage);
        source.onerror = () => {
          if (source) {
            source.close();
            source = null;
          }
          if (!cancelled && !finalizedRef.current) {
            startPolling();
          }
        };
      } catch {
        startPolling();
      }
    } else {
      startPolling();
    }

    return () => {
      cancelled = true;
      stopTimers();
      activeStreamCleanups.delete(forceClose);
    };
  }, [jobId, reset]);

  return {
    status,
    nodeProgress,
    metrics,
    result,
    error,
    elapsedMs,
    transport,
    jobData,
    isRunning: Boolean(jobId && status && !TERMINAL_STATUSES.has(status)),
    reset,
  };
}
