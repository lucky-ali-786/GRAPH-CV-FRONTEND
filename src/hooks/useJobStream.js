import { useState, useEffect, useRef, useCallback } from 'react';
import { toolsApi, isAuthExpirySignal, triggerAuthExpiry } from '../services/api';
import { isRetrySignal, sanitizeStageMessage } from '../lib/formatters';
import {
  extractJobPayload,
  isTerminalFailure,
  isTerminalStatus,
  isTerminalSuccess,
  normalizeStatus,
  toCanonicalJobStatus,
} from '../lib/jobStatus';

const RECONNECT_DELAYS_MS = [1500, 3000, 5000];
const POLL_INTERVAL_MS = 3000;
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

function sanitizeNodeSteps(steps) {
  if (!Array.isArray(steps)) return [];
  return steps.map((step) => {
    if (!step || typeof step !== 'object') return step;
    const cleanedLabel = sanitizeStageMessage(step.label || step.name || step.node, step.label || step.name || '');
    return {
      ...step,
      label: cleanedLabel,
    };
  });
}

export function useJobStream(jobId, { onComplete, onFail } = {}) {
  const [status, setStatus] = useState(null);
  const [nodeProgress, setNodeProgress] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [stageMessage, setStageMessage] = useState('');
  const [isRetrying, setIsRetrying] = useState(false);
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
    setStageMessage('');
    setIsRetrying(false);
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
    let reconnectTimer = null;
    let clockTimer = null;
    let reconnectAttempt = 0;
    let checkingAfterDrop = false;

    finalizedRef.current = false;
    startRef.current = Date.now();
    setStatus('WAITING');
    setNodeProgress([]);
    setMetrics(null);
    setResult(null);
    setError(null);
    setStageMessage('');
    setIsRetrying(false);
    setElapsedMs(0);
    setTransport('sse');

    const closeSource = () => {
      if (source) {
        source.close();
        source = null;
      }
    };

    const stopTimers = () => {
      closeSource();
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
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
      if (cancelled || !raw) return null;
      const data = extractJobPayload(raw);
      if (!data) return null;

      const rawStatusText = normalizeStatus(data.status || raw.event || '');
      const canonicalStatus = toCanonicalJobStatus(rawStatusText);
      const rawErr = data.error || data.result?.error || '';
      const rawCode = data.code || data.result?.code || '';
      const rawMsg = data.message || data.stageMessage || data.stage || data.step || '';

      if (isAuthExpirySignal(data.statusCode, rawErr, rawCode)) {
        forceClose();
        triggerAuthExpiry();
        return null;
      }

      const terminalSuccess = isTerminalSuccess(rawStatusText);
      const terminalFailure = isTerminalFailure(rawStatusText);
      const terminal = terminalSuccess || terminalFailure;

      const retryActive =
        !terminal &&
        (isRetrySignal(rawStatusText, rawMsg) ||
          isRetrySignal(rawStatusText, rawErr) ||
          Number(data.attempt) > 1);

      if (canonicalStatus) {
        setStatus(retryActive ? 'PROCESSING' : canonicalStatus);
      }
      setIsRetrying(retryActive);

      if (retryActive) {
        setStageMessage('Still working on your resume — finalizing details...');
      } else if (rawMsg) {
        const cleaned = sanitizeStageMessage(rawMsg);
        if (cleaned) setStageMessage(cleaned);
      }

      if (Array.isArray(data.nodeProgress)) {
        setNodeProgress(sanitizeNodeSteps(data.nodeProgress));
      } else if (data.node || data.nodeId || data.label) {
        const key = data.node || data.nodeId || data.label;
        const cleanedLabel = sanitizeStageMessage(data.label || data.name || data.node, key);
        const entry = { ...data, label: cleanedLabel };
        setNodeProgress((prev) => {
          const idx = prev.findIndex((item) => (item.node || item.nodeId || item.label) === key);
          if (idx === -1) return [...prev, entry];
          const next = [...prev];
          next[idx] = { ...next[idx], ...entry };
          return next;
        });
      }

      if (data.metrics) setMetrics(data.metrics);
      if (data.result !== undefined) setResult(data.result);
      if (terminalFailure && rawErr) setError(rawErr);
      setJobData((prev) => ({ ...(prev || {}), ...data, status: canonicalStatus || prev?.status }));

      if (terminal && !finalizedRef.current) {
        finalizedRef.current = true;
        setIsRetrying(false);
        if (startRef.current) {
          setElapsedMs(data.metrics?.totalDurationMs || Date.now() - startRef.current);
        }
        stopTimers();
        if (terminalSuccess && onCompleteRef.current) {
          onCompleteRef.current({ ...data, status: 'COMPLETED' });
        } else if (terminalFailure && onFailRef.current) {
          onFailRef.current({ ...data, status: 'FAILED' });
        }
      }

      return canonicalStatus || null;
    };

    const pollOnce = async () => {
      if (cancelled || finalizedRef.current) return null;
      try {
        const payload = await toolsApi.getJob(jobId);
        return applyPayload(payload);
      } catch (err) {
        if (err?.isAuthExpired || isAuthExpirySignal(err?.status, err?.message, err?.code)) {
          forceClose();
          triggerAuthExpiry();
          return 'AUTH_EXPIRED';
        }
        if (!cancelled && err?.status === 404 && !finalizedRef.current) {
          finalizedRef.current = true;
          setIsRetrying(false);
          setError(err.message || 'Job not found');
          setStatus('FAILED');
          stopTimers();
          if (onFailRef.current) {
            onFailRef.current({ error: err.message || 'Job not found' });
          }
          return 'FAILED';
        }
        return null;
      }
    };

    const startPolling = () => {
      if (cancelled || pollTimer || finalizedRef.current) return;
      closeSource();
      setTransport('polling');
      pollOnce();
      pollTimer = setInterval(() => {
        pollOnce();
      }, POLL_INTERVAL_MS);
    };

    const handleMessage = (event) => {
      if (cancelled || finalizedRef.current) return;
      try {
        const parsed = JSON.parse(event.data);
        reconnectAttempt = 0;
        const eventName = normalizeStatus(event?.type);
        if (
          parsed &&
          typeof parsed === 'object' &&
          !parsed.status &&
          (isTerminalStatus(eventName) || eventName === 'progress' || eventName === 'retry')
        ) {
          applyPayload({ ...parsed, status: eventName });
        } else if (
          parsed &&
          typeof parsed === 'object' &&
          isTerminalStatus(eventName) &&
          !isTerminalStatus(parsed.status)
        ) {
          applyPayload({ ...parsed, status: eventName });
        } else {
          applyPayload(parsed);
        }
      } catch {
        return;
      }
    };

    const connectSse = () => {
      if (cancelled || finalizedRef.current || typeof EventSource === 'undefined') {
        startPolling();
        return;
      }
      closeSource();
      setTransport('sse');
      try {
        source = new EventSource(toolsApi.getJobStreamUrl(jobId), { withCredentials: true });
        source.onmessage = handleMessage;
        source.addEventListener('snapshot', handleMessage);
        source.addEventListener('node', handleMessage);
        source.addEventListener('progress', handleMessage);
        source.addEventListener('retry', handleMessage);
        source.addEventListener('complete', handleMessage);
        source.addEventListener('completed', handleMessage);
        source.addEventListener('done', handleMessage);
        source.addEventListener('failed', handleMessage);
        source.addEventListener('error', (event) => {
          if (event?.data) {
            handleMessage(event);
          }
        });
        source.onerror = async () => {
          closeSource();
          if (cancelled || finalizedRef.current || checkingAfterDrop) return;
          checkingAfterDrop = true;
          const serverStatus = await pollOnce();
          checkingAfterDrop = false;
          if (cancelled || finalizedRef.current || serverStatus === 'AUTH_EXPIRED') return;
          if (serverStatus && isTerminalStatus(serverStatus)) return;

          if (reconnectAttempt < RECONNECT_DELAYS_MS.length) {
            const delay = RECONNECT_DELAYS_MS[reconnectAttempt];
            reconnectAttempt += 1;
            if (reconnectTimer) clearTimeout(reconnectTimer);
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              if (!cancelled && !finalizedRef.current) {
                connectSse();
              }
            }, delay);
          } else {
            startPolling();
          }
        };
      } catch {
        startPolling();
      }
    };

    connectSse();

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
    stageMessage,
    isRetrying,
    elapsedMs,
    transport,
    jobData,
    isRunning: Boolean(jobId && status && !isTerminalStatus(status)),
    reset,
  };
}
