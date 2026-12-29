export const SKILL_CATEGORIES = [
  'Languages',
  'Frameworks & Libraries',
  'Databases',
  'Cloud & DevOps',
  'Tools & Platforms',
  'Core CS & Concepts',
  'Other',
];

export function formatElapsedMs(ms) {
  const num = Number(ms);
  if (!Number.isFinite(num) || num <= 0) return '0.0s';
  const seconds = num / 1000;
  return `${seconds < 10 ? '0' : ''}${seconds.toFixed(1)}s`;
}

export function formatDurationShort(ms) {
  const num = Number(ms);
  if (!Number.isFinite(num) || num <= 0) return '—';
  if (num < 1000) return `${Math.round(num)}ms`;
  return `${(Math.round(num / 100) / 10).toFixed(1)}s`;
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  const diffSec = Math.round((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function parseBoldSegments(text) {
  if (!text) return [];
  const source = String(text).replace(/<\/?(strong|b)>/gi, '**');
  const parts = [];
  const pattern = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: source.slice(lastIndex, match.index), bold: false });
    }
    parts.push({ text: match[1], bold: true });
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < source.length) {
    parts.push({ text: source.slice(lastIndex), bold: false });
  }
  return parts;
}

export function groupSkillsByCategory(skills = []) {
  const map = new Map();
  SKILL_CATEGORIES.forEach((cat) => map.set(cat, []));
  if (!Array.isArray(skills)) return map;

  skills.forEach((skill) => {
    if (!skill) return;
    const item = typeof skill === 'string' ? { name: skill, category: 'Other', source: 'manual' } : skill;
    const rawCat = item.category || 'Other';
    const matchedCat =
      SKILL_CATEGORIES.find((c) => c.toLowerCase() === String(rawCat).toLowerCase()) || 'Other';
    map.get(matchedCat).push(item);
  });

  return map;
}

export function getHistoryBadge(job) {
  const type = String(job?.type || '').toLowerCase();
  const mode = String(job?.mode || job?.inputMeta?.mode || '').toLowerCase();
  if (type.includes('eval')) return { label: 'ATS Score', key: 'ats-evaluation' };
  if (type.includes('enhance')) {
    if (mode === 'jd-tailored') return { label: 'JD Enhancer', key: 'ats-enhancement' };
    return { label: 'Normal Enhancer', key: 'ats-enhancement' };
  }
  if (type.includes('roast')) return { label: 'Roast', key: 'roast' };
  if (type.includes('latex')) return { label: 'LaTeX Import', key: 'latex-convert' };
  if (type.includes('skill')) return { label: 'Skill Extract', key: 'resume-skill-extract' };
  return { label: job?.type || 'Job', key: type };
}

export function getHistoryMetric(job) {
  const result = job?.result || {};
  const type = String(job?.type || '').toLowerCase();
  if (type.includes('eval') && result.overall_score != null) {
    const fit = result.final_fit ? ` · ${result.final_fit}` : '';
    return `${result.overall_score}/100${fit}`;
  }
  if (type.includes('enhance')) {
    const before = Number(result.current_regex_ats_score);
    const after = Number(result.projected_ats_score_after_edits);
    if (Number.isFinite(before) && Number.isFinite(after) && after > before) {
      return `+${after - before} Lift`;
    }
    if (Array.isArray(result.bullet_diffs) && result.bullet_diffs.length > 0) {
      const count = result.bullet_diffs.length;
      return `${count} ${count === 1 ? 'Diff' : 'Diffs'}`;
    }
  }
  if (type.includes('roast') && Array.isArray(result.section_burns)) {
    const count = result.section_burns.length;
    return `${count} ${count === 1 ? 'Burn' : 'Burns'}`;
  }
  return job?.status === 'COMPLETED' ? 'Ready' : job?.status || 'Pending';
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function extractAuthPayload(payload) {
  const user = payload?.user || payload?.data?.user || (payload?._id || payload?.email ? payload : null);
  const token =
    payload?.accessToken ||
    payload?.token ||
    payload?.data?.accessToken ||
    payload?.data?.token ||
    null;
  return { user, token };
}

export function getSkillCount(resume) {
  if (Array.isArray(resume?.extractedSkills)) return resume.extractedSkills.length;
  if (typeof resume?.skillCount === 'number') return resume.skillCount;
  if (typeof resume?.skillsCount === 'number') return resume.skillsCount;
  return 0;
}

const RAW_INTERNAL_NOISE = /\b(bullmq|langgraph|redis|mongodb|express|aborterror|attempt\s+\d+\s*\/\s*\d+|this operation was aborted|socket hang up|econnaborted|etimedout)\b/i;

export function isRetrySignal(rawStatus, rawMessage = '') {
  const status = String(rawStatus || '').toUpperCase();
  const text = String(rawMessage || '').toLowerCase();
  return (
    status === 'RETRYING' ||
    status === 'RETRY' ||
    text.includes('retrying') ||
    /attempt\s+\d+\s*\/\s*\d+/.test(text) ||
    text.includes('aborted')
  );
}

export function sanitizeStageMessage(rawMessage, fallback = '') {
  const text = String(rawMessage || '').trim();
  if (!text) return fallback;
  if (isRetrySignal('', text)) {
    return 'Still working on your resume — finalizing details...';
  }
  if (RAW_INTERNAL_NOISE.test(text)) {
    return fallback || 'Working on your resume...';
  }
  return text;
}

export function formatJobErrorMessage(rawError, type = '') {
  const text = String(rawError || '').trim();
  const lower = text.toLowerCase();
  const isEnhancer = String(type || '').toLowerCase().includes('enhance');
  const isTimeoutOrAbort =
    !text ||
    lower.includes('abort') ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('econnaborted') ||
    lower.includes('etimedout') ||
    lower.includes('network error') ||
    lower.includes('socket hang up') ||
    lower.includes('failed to fetch');

  if (isTimeoutOrAbort) {
    return isEnhancer
      ? 'This enhancement took longer than expected. Your resume is saved — click retry to run it again.'
      : 'This request took longer than expected. Please try again.';
  }

  if (RAW_INTERNAL_NOISE.test(text)) {
    return isEnhancer
      ? 'This enhancement took longer than expected. Your resume is saved — click retry to run it again.'
      : 'Something interrupted processing. Please try again.';
  }

  return text;
}
