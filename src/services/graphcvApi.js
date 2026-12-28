const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:8000' : '')
).trim().replace(/\/+$/, '');
const RESUME_API = `${API_BASE_URL}/resume/api/v1`;

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'include',
    ...options,
  });
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const err = new Error(payload?.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }
  return payload;
}

function buildMultipart(fields) {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, value);
    }
  });
  return formData;
}

export function triggerEvaluation({ resumeImage, resumeImageUrl, jdImage, jdText, trackName }) {
  const body = buildMultipart({ resumeImage, resumeImageUrl, jdImage, jdText, trackName });
  return requestJson(`${RESUME_API}/evaluate`, { method: 'POST', body });
}

export function triggerEnhancement({ resumeImage, resumeImageUrl, jdText, targetRole, trackName }) {
  const body = buildMultipart({ resumeImage, resumeImageUrl, jdText, targetRole, trackName });
  return requestJson(`${RESUME_API}/enhance`, { method: 'POST', body });
}

export function triggerProofAudit({ resumeImage, resumeImageUrl, trackName }) {
  const body = buildMultipart({ resumeImage, resumeImageUrl, trackName });
  return requestJson(`${RESUME_API}/audit-proof`, { method: 'POST', body });
}

export function triggerInterviewBrief({ resumeImage, resumeImageUrl, jdImage, jdText, targetRole }) {
  const body = buildMultipart({ resumeImage, resumeImageUrl, jdImage, jdText, targetRole });
  return requestJson(`${RESUME_API}/interview-brief`, { method: 'POST', body });
}

export function triggerVersionCompare({
  resumeImageA,
  resumeImageUrlA,
  resumeImageB,
  resumeImageUrlB,
  jdText,
  targetRole,
}) {
  const body = buildMultipart({
    resumeImageA,
    resumeImageUrlA,
    resumeImageB,
    resumeImageUrlB,
    jdText,
    targetRole,
  });
  return requestJson(`${RESUME_API}/compare`, { method: 'POST', body });
}

export function triggerCritique({ resume, resumeImageUrl, trackName }) {
  const body = buildMultipart({ resume, resumeImageUrl, trackName });
  return requestJson(`${RESUME_API}/upload`, { method: 'POST', body });
}

export function getJobById(jobId) {
  return requestJson(`${RESUME_API}/jobs/${encodeURIComponent(jobId)}`);
}

export function getJobStreamUrl(jobId) {
  return `${RESUME_API}/jobs/${encodeURIComponent(jobId)}/stream`;
}

export function toggleJobShareLink(jobId) {
  return requestJson(`${RESUME_API}/jobs/${encodeURIComponent(jobId)}/share`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function getSharedJobReport(token) {
  const response = await fetch(`${RESUME_API}/share/${encodeURIComponent(token)}`, {
    credentials: 'omit',
  });
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const err = new Error(payload?.message || 'Shared report not found or disabled.');
    err.status = response.status;
    throw err;
  }
  return payload;
}

export async function addMentorNote(token, { authorName, section, note }) {
  const response = await fetch(`${RESUME_API}/share/${encodeURIComponent(token)}/notes`, {
    method: 'POST',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ authorName, section, note }),
  });
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const err = new Error(payload?.message || 'Unable to submit mentor note.');
    err.status = response.status;
    throw err;
  }
  return payload;
}

export function getUnifiedHistory({ type = 'ALL', status = 'ALL', page = 1, limit = 20 } = {}) {
  const params = new URLSearchParams();
  if (type && type !== 'ALL') params.set('type', type);
  if (status && status !== 'ALL') params.set('status', status);
  params.set('page', String(page));
  params.set('limit', String(limit));
  return requestJson(`${RESUME_API}/history/all?${params.toString()}`);
}

export function getProofAuditHistory() {
  return requestJson(`${RESUME_API}/history/proof-audits`);
}

export function getInterviewBriefHistory() {
  return requestJson(`${RESUME_API}/history/interview-briefs`);
}

export function getComparisonHistory() {
  return requestJson(`${RESUME_API}/history/comparisons`);
}

export function getAnalyticsSummary() {
  return requestJson(`${RESUME_API}/analytics/summary`);
}

export function getMyResumes() {
  return requestJson(`${RESUME_API}/myresumes`);
}
