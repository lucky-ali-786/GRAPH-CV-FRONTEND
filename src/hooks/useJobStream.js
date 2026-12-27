import { useState, useEffect, useRef, useCallback } from 'react';
import { getJobById, getJobStreamUrl } from '../services/graphcvApi';

const TERMINAL_STATES = new Set(['COMPLETED', 'FAILED']);

export function useJobStream(jobId, { onComplete, onFail } = {}) {
  const [status, setStatus] = useState(null);
  const [nodeProgress, setNodeProgress] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [result, setResult] = useState(null);
  const [inputMeta, setInputMeta] = useState(null);
  const [error, setError] = useState(null);
  const [jobData, setJobData] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const onFailRef = useRef(onFail);
  const finalizedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onFailRef.current = onFail;
  }, [onComplete, onFail]);

  const reset = useCallback(() => {
    setStatus(null);
    setNodeProgress([]);
    setMetrics(null);
    setResult(null);
    setInputMeta(null);
    setError(null);
    setJobData(null);
    setIsStreaming(false);
    finalizedRef.current = false;
  }, []);

  useEffect(() => {
    if (!jobId) {
      reset();
      return undefined;
    }

    let cancelled = false;
    let source = null;
    let pollTimer = null;
    finalizedRef.current = false;
    setError(null);
    setIsStreaming(true);

    const applyPayload = (raw) => {
      if (cancelled || !raw) return;
      const data = raw.data || raw;
      const nextStatus = data.status ? String(data.status).toUpperCase() : null;
      if (nextStatus) setStatus(nextStatus);
      if (Array.isArray(data.nodeProgress)) setNodeProgress(data.nodeProgress);
      if (data.metrics) setMetrics(data.metrics);
      if (data.result !== undefined) setResult(data.result);
      if (data.inputMeta) setInputMeta(data.inputMeta);
      if (data.error || data.result?.error) setError(data.error || data.result?.error);
      setJobData(data);

      if (nextStatus && TERMINAL_STATES.has(nextStatus) && !finalizedRef.current) {
        finalizedRef.current = true;
        setIsStreaming(false);
        if (source) {
          source.close();
          source = null;
        }
        if (pollTimer) {
          clearInterval(pollTimer);
          pollTimer = null;
        }
        if (nextStatus === 'COMPLETED' && onCompleteRef.current) {
          onCompleteRef.current(data);
        } else if (nextStatus === 'FAILED' && onFailRef.current) {
          onFailRef.current(data);
        }
      }
    };

    const mergeNodeEvent = (eventData) => {
      if (cancelled || !eventData) return;
      if (eventData.status) {
        const st = String(eventData.status).toUpperCase();
        if (TERMINAL_STATES.has(st)) {
          applyPayload(eventData);
          return;
        }
        setStatus(st);
      }
      if (Array.isArray(eventData.nodeProgress)) {
        setNodeProgress(eventData.nodeProgress);
      } else if (eventData.node || eventData.id || eventData.label) {
        const key = eventData.node || eventData.id || eventData.label;
        setNodeProgress((prev) => {
          const idx = prev.findIndex((item) => (item.node || item.id || item.label) === key);
          if (idx === -1) return [...prev, eventData];
          const next = [...prev];
          next[idx] = { ...next[idx], ...eventData };
          return next;
        });
      }
      if (eventData.metrics) setMetrics(eventData.metrics);
      if (eventData.result !== undefined) setResult(eventData.result);
      if (eventData.inputMeta) setInputMeta(eventData.inputMeta);
      if (eventData.error) setError(eventData.error);
    };

    const startPolling = () => {
      if (cancelled || pollTimer || finalizedRef.current) return;
      const pollOnce = async () => {
        if (cancelled || finalizedRef.current) return;
        try {
          const payload = await getJobById(jobId);
          applyPayload(payload);
        } catch (err) {
          if (!cancelled && err.status === 404) {
            setError(err.message);
            setIsStreaming(false);
            if (pollTimer) {
              clearInterval(pollTimer);
              pollTimer = null;
            }
          }
        }
      };
      pollOnce();
      pollTimer = setInterval(pollOnce, 3000);
    };

    const handleMessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data);
        if (evt.type === 'snapshot') {
          applyPayload(parsed);
        } else {
          mergeNodeEvent(parsed);
        }
      } catch {
        return;
      }
    };

    if (typeof EventSource !== 'undefined') {
      try {
        source = new EventSource(getJobStreamUrl(jobId), { withCredentials: true });
        source.addEventListener('snapshot', handleMessage);
        source.addEventListener('node', handleMessage);
        source.addEventListener('progress', handleMessage);
        source.addEventListener('complete', handleMessage);
        source.addEventListener('failed', handleMessage);
        source.onmessage = handleMessage;
        source.onerror = () => {
          if (source) {
            source.close();
            source = null;
          }
          if (!finalizedRef.current && !cancelled) {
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
      if (source) {
        source.close();
        source = null;
      }
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };
  }, [jobId, reset]);

  return {
    status,
    nodeProgress,
    metrics,
    result,
    inputMeta,
    error,
    jobData,
    isStreaming,
    reset,
  };
}
