export const TERMINAL_SUCCESS_STATUSES = new Set([
  'completed',
  'complete',
  'done',
  'succeeded',
]);

export const TERMINAL_FAILURE_STATUSES = new Set([
  'failed',
  'error',
  'cancelled',
]);

export function normalizeStatus(status) {
  return String(status || '').trim().toLowerCase();
}

export function isTerminalSuccess(status) {
  return TERMINAL_SUCCESS_STATUSES.has(normalizeStatus(status));
}

export function isTerminalFailure(status) {
  return TERMINAL_FAILURE_STATUSES.has(normalizeStatus(status));
}

export function isTerminalStatus(status) {
  const normalized = normalizeStatus(status);
  return (
    TERMINAL_SUCCESS_STATUSES.has(normalized) ||
    TERMINAL_FAILURE_STATUSES.has(normalized)
  );
}

export function toCanonicalJobStatus(status) {
  const normalized = normalizeStatus(status);
  if (!normalized) return '';
  if (TERMINAL_SUCCESS_STATUSES.has(normalized)) return 'COMPLETED';
  if (TERMINAL_FAILURE_STATUSES.has(normalized)) return 'FAILED';
  if (normalized === 'queued' || normalized === 'waiting' || normalized === 'delayed') {
    return 'QUEUED';
  }
  if (normalized === 'retrying' || normalized === 'retry') {
    return 'RETRYING';
  }
  return 'PROCESSING';
}

export function getJobId(job) {
  if (!job) return '';
  return String(job.jobId || job._id || job.id || '').trim();
}

export function getJobTypeMeta(rawType, rawMode = '') {
  const type = String(rawType || '').trim().toLowerCase();
  const mode = String(rawMode || '').trim().toLowerCase();

  if (type.includes('roast')) {
    return { type: 'roast', label: 'Roast', route: '/roast', mode };
  }
  if (type.includes('enhance')) {
    return {
      type: 'ats-enhancement',
      label: mode === 'jd-tailored' ? 'JD Enhancer' : 'Enhancer',
      route: '/enhance',
      mode: mode || 'normal',
    };
  }
  if (type.includes('eval')) {
    return { type: 'ats-evaluation', label: 'ATS Score', route: '/evaluate', mode };
  }
  if (type.includes('latex')) {
    return { type: 'latex-convert', label: 'LaTeX Import', route: '/latex', mode };
  }
  if (type.includes('skill')) {
    return { type: 'resume-skill-extract', label: 'Skill Extract', route: '/profile', mode };
  }
  return {
    type: type || 'job',
    label: rawType || 'Job',
    route: '/history',
    mode,
  };
}

export function getJobCompositeKey(type, resumeId) {
  const cleanType = String(type || '').trim().toLowerCase();
  const cleanResumeId = String(resumeId || '').trim();
  if (!cleanType || !cleanResumeId) return '';
  return `${cleanType}:${cleanResumeId}`;
}

export function buildJobRoute(route = '/history', jobId = '') {
  const base = String(route || '/history');
  if (!jobId) return base;
  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}jobId=${encodeURIComponent(jobId)}`;
}

export function extractJobPayload(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)) {
    return { ...raw, ...raw.data };
  }
  if (raw.job && typeof raw.job === 'object' && !Array.isArray(raw.job)) {
    return { ...raw, ...raw.job };
  }
  return raw;
}

export function extractActiveJobsList(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  if (Array.isArray(payload.jobs)) return payload.jobs;
  if (Array.isArray(payload.activeJobs)) return payload.activeJobs;
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.data)) return payload.data;
  return [];
}

export function formatCompletionToastTitle(job, status) {
  const type = String(job?.type || '').toLowerCase();
  const resumeName = String(job?.resumeName || job?.inputMeta?.resumeName || '').trim();
  const label = String(job?.label || 'Job').trim();

  if (isTerminalSuccess(status)) {
    if (type.includes('roast')) {
      return resumeName ? `Roast completed for ${resumeName}` : 'Roast completed';
    }
    if (type.includes('enhance')) {
      return resumeName ? `Enhancement completed for ${resumeName}` : 'Enhancement completed';
    }
    if (type.includes('eval')) {
      return resumeName ? `ATS evaluation completed for ${resumeName}` : 'ATS evaluation completed';
    }
    return resumeName ? `${label} completed for ${resumeName}` : `${label} completed`;
  }

  return resumeName ? `${label} failed for ${resumeName}` : `${label} failed`;
}
