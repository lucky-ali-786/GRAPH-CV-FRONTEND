export const JOB_TYPE_META = {
  EVALUATION: {
    label: 'ATS Scorecard',
    shortLabel: 'ATS',
    route: '/evaluate',
    detailRoute: '/atseval-result-detail',
  },
  ENHANCEMENT: {
    label: 'JD Tailor & LaTeX',
    shortLabel: 'Tailor',
    route: '/enhance',
    detailRoute: '/enhancement-result-detail',
  },
  PROOF_AUDIT: {
    label: 'Proof Audit',
    shortLabel: 'Proof',
    route: '/audit-proof',
    detailRoute: '/audit-proof',
  },
  COMPARISON: {
    label: 'Version Compare',
    shortLabel: 'Compare',
    route: '/compare',
    detailRoute: '/compare',
  },
  INTERVIEW_BRIEF: {
    label: 'Interview Brief',
    shortLabel: 'Brief',
    route: '/interview-brief',
    detailRoute: '/interview-brief',
  },
  ROAST: {
    label: 'Direct Critique',
    shortLabel: 'Critique',
    route: '/roast',
    detailRoute: '/roast-result-detail',
  },
};

export function normalizeJobType(type) {
  const raw = String(type || '').toUpperCase();
  if (raw.includes('EVAL') || raw.includes('ATS')) return 'EVALUATION';
  if (raw.includes('ENHANCE') || raw.includes('TAILOR')) return 'ENHANCEMENT';
  if (raw.includes('PROOF') || raw.includes('AUDIT')) return 'PROOF_AUDIT';
  if (raw.includes('COMPAR') || raw.includes('VERSION')) return 'COMPARISON';
  if (raw.includes('INTERVIEW') || raw.includes('BRIEF')) return 'INTERVIEW_BRIEF';
  return 'ROAST';
}

export function normalizeVaultResumes(data) {
  if (!data) return [];
  const items = [];
  if (Array.isArray(data.resumeHistory)) {
    let idx = 0;
    data.resumeHistory.forEach((entry) => {
      if (Array.isArray(entry?.links)) {
        entry.links.forEach((url) => {
          if (url) {
            items.push({
              id: entry._id ? `${entry._id}-${idx}` : `vault-${idx}`,
              url,
              createdAt: entry.createdAt || null,
              trackName: entry.trackName || '',
              label: entry.trackName || `Resume ${idx + 1}`,
            });
            idx += 1;
          }
        });
      }
    });
  } else if (Array.isArray(data.links)) {
    data.links.forEach((url, idx) => {
      if (url) {
        items.push({
          id: `vault-${idx}`,
          url,
          createdAt: null,
          trackName: '',
          label: `Resume ${idx + 1}`,
        });
      }
    });
  } else if (Array.isArray(data)) {
    data.forEach((entry, idx) => {
      const url = typeof entry === 'string' ? entry : entry?.url || entry?.resumeLinkUsed;
      if (url) {
        items.push({
          id: entry?._id || `vault-${idx}`,
          url,
          createdAt: entry?.createdAt || null,
          trackName: entry?.trackName || '',
          label: entry?.trackName || `Resume ${idx + 1}`,
        });
      }
    });
  }
  return items;
}

export function formatDurationMs(ms) {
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

export function extractJobMetricLabel(job) {
  const result = job?.result || {};
  const type = normalizeJobType(job?.type);
  if (type === 'EVALUATION' && result.overall_score != null) {
    return `Score ${result.overall_score}/100`;
  }
  if (type === 'PROOF_AUDIT' && result.credibility_score != null) {
    return `Credibility ${result.credibility_score}%`;
  }
  if (type === 'COMPARISON') {
    const delta = Number(result.score_delta);
    if (Number.isFinite(delta)) {
      const sign = delta > 0 ? '+' : '';
      return `${result.winner || 'Delta'} ${sign}${delta}`;
    }
    if (result.winner) return String(result.winner);
  }
  if (type === 'INTERVIEW_BRIEF' && Array.isArray(result.questions)) {
    const count = result.questions.length;
    return `${count} ${count === 1 ? 'Question' : 'Questions'}`;
  }
  if (type === 'ENHANCEMENT' && Array.isArray(result.bullet_diffs)) {
    const count = result.bullet_diffs.length;
    return `${count} ${count === 1 ? 'Diff' : 'Diffs'}`;
  }
  return job?.status === 'COMPLETED' ? 'Ready' : job?.status || 'Pending';
}

export function parseBoldSegments(text) {
  if (!text) return [];
  const source = String(text);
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

export function countWords(text) {
  if (!text) return 0;
  return String(text).trim().split(/\s+/).filter(Boolean).length;
}

export function buildReportMarkdown(job) {
  const result = job?.result || {};
  const type = normalizeJobType(job?.type);
  const meta = JOB_TYPE_META[type] || { label: 'Graph CV Report' };
  const lines = [`# Graph CV — ${meta.label}`, ''];

  if (job?.createdAt) {
    lines.push(`Generated: ${new Date(job.createdAt).toLocaleString()}`, '');
  }

  if (type === 'EVALUATION') {
    if (result.overall_score != null) lines.push(`**Overall ATS Score:** ${result.overall_score}/100`);
    if (result.final_fit) lines.push(`**Final Fit:** ${result.final_fit}`);
    if (result.executive_summary) lines.push('', '## Executive Summary', '', result.executive_summary);
    if (Array.isArray(result.priority_action_plan) && result.priority_action_plan.length > 0) {
      lines.push('', '## Priority Action Plan', '');
      result.priority_action_plan.forEach((step, idx) => {
        const text = typeof step === 'string' ? step : step.action || step.title || JSON.stringify(step);
        lines.push(`${idx + 1}. ${text}`);
      });
    }
    if (Array.isArray(result.critical_flags) && result.critical_flags.length > 0) {
      lines.push('', '## Critical Flags', '');
      result.critical_flags.forEach((flag) => lines.push(`- ${flag}`));
    }
  } else if (type === 'ENHANCEMENT') {
    if (Array.isArray(result.bullet_diffs) && result.bullet_diffs.length > 0) {
      lines.push('## Bullet Diffs', '');
      result.bullet_diffs.forEach((diff) => {
        lines.push(`- **Original:** ${diff.original || ''}`);
        lines.push(`- **Rewritten:** ${diff.rewritten || ''}`);
        if (diff.reason) lines.push(`  - *Why:* ${diff.reason}`);
        lines.push('');
      });
    }
    if (result.latex_snippets && typeof result.latex_snippets === 'object') {
      lines.push('## Overleaf LaTeX Snippets', '');
      Object.entries(result.latex_snippets).forEach(([section, snippet]) => {
        if (snippet) {
          lines.push(`### ${section}`, '', '```latex', snippet, '```', '');
        }
      });
    }
    if (result.general_ats_advice) {
      lines.push('## ATS Advice', '', result.general_ats_advice);
    }
  } else if (type === 'PROOF_AUDIT') {
    if (result.credibility_score != null) lines.push(`**Credibility Score:** ${result.credibility_score}/100`);
    if (result.overall_status) lines.push(`**Status:** ${result.overall_status}`);
    if (Array.isArray(result.link_checks) && result.link_checks.length > 0) {
      lines.push('', '## Live URL Checks', '');
      result.link_checks.forEach((l) => lines.push(`- ${l.url} — ${l.status || l.statusCode || 'Unknown'}`));
    }
    if (Array.isArray(result.public_claims) && result.public_claims.length > 0) {
      lines.push('', '## Public Claims', '');
      result.public_claims.forEach((c) => lines.push(`- **[${c.status || 'Check'}]** ${c.claim}: ${c.evidence || ''}`));
    }
  } else if (type === 'COMPARISON') {
    if (result.winner) lines.push(`**Winner:** ${result.winner}`);
    if (result.score_delta != null) lines.push(`**Score Delta:** ${result.score_delta > 0 ? '+' : ''}${result.score_delta}`);
    if (result.summary) lines.push('', result.summary);
    if (Array.isArray(result.improvements) && result.improvements.length > 0) {
      lines.push('', '## Improvements', '');
      result.improvements.forEach((item) => lines.push(`- ${typeof item === 'string' ? item : item.detail || item.title}`));
    }
    if (Array.isArray(result.regressions) && result.regressions.length > 0) {
      lines.push('', '## Regressions', '');
      result.regressions.forEach((item) => lines.push(`- ${typeof item === 'string' ? item : item.detail || item.title}`));
    }
  } else if (type === 'INTERVIEW_BRIEF') {
    if (result.target_role) lines.push(`**Target Role:** ${result.target_role}`);
    if (Array.isArray(result.questions) && result.questions.length > 0) {
      lines.push('', '## Technical Cross-Examination', '');
      result.questions.forEach((q, idx) => {
        lines.push(`### ${String(idx + 1).padStart(2, '0')}. ${q.topic || 'Question'}`);
        lines.push('', q.question || '');
        if (q.what_interviewer_tests) lines.push('', `*Tests:* ${q.what_interviewer_tests}`);
        lines.push('');
      });
    }
    if (result.cold_email) {
      lines.push('## Recruiter Cold Email', '');
      if (result.cold_email.subject) lines.push(`**Subject:** ${result.cold_email.subject}`, '');
      if (result.cold_email.body) lines.push(result.cold_email.body, '');
    }
    if (result.referral_dm) {
      lines.push('## Referral DM', '', typeof result.referral_dm === 'string' ? result.referral_dm : result.referral_dm.body || '');
    }
  } else if (result.roast) {
    lines.push(result.roast);
  }

  return lines.join('\n').trim() + '\n';
}

export function getStoredSafeString(value) {
  if (typeof value === 'string') return value;
  if (value == null) return '';
  if (typeof value === 'object') {
    return value.detail || value.title || value.action || value.message || value.label || JSON.stringify(value);
  }
  return String(value);
}
