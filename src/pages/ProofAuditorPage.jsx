import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink, CheckCircle2, AlertCircle, AlertTriangle, GitBranch, History, ShieldCheck } from 'lucide-react';
import { triggerProofAudit, getProofAuditHistory } from '../services/graphcvApi';
import { useJobStream } from '../hooks/useJobStream';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime, getStoredSafeString } from '../lib/graphcvV2Utils';
import ResumeSourcePicker from '../components/shared/ResumeSourcePicker';
import LiveAgentPipeline from '../components/shared/LiveAgentPipeline';
import JobErrorRefundNotice from '../components/shared/JobErrorRefundNotice';
import ShareReportButton from '../components/shared/ShareReportButton';
import ExportReportButton from '../components/shared/ExportReportButton';
import GlassButton from '../components/ui/GlassButton';
import PixelGenerateButton from '../components/ui/PixelGenerateButton';

const PROOF_STEPS = ['Blueprint Extractor', 'Deterministic Link Check', 'Public Claim Verifier'];

export function ProofAuditReportBody({ job, showActions = true }) {
  const [claimFilter, setClaimFilter] = useState('All');
  const result = job?.result || {};
  const score = result.credibility_score;
  const linkChecks = Array.isArray(result.link_checks) ? result.link_checks : [];
  const githubAudits = Array.isArray(result.github_audits) ? result.github_audits : [];
  const publicClaims = Array.isArray(result.public_claims) ? result.public_claims : [];

  const filteredClaims = publicClaims.filter((c) => {
    if (claimFilter === 'All') return true;
    const st = String(c.status || '').toLowerCase();
    return st.includes(claimFilter.toLowerCase());
  });

  const scoreTone =
    score >= 80 ? 'text-success' : score >= 60 ? 'text-warning' : score != null ? 'text-danger' : 'text-ink-secondary';

  return (
    <div className="flex flex-col gap-6">
      <div className="glass-surface rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-24 h-24 rounded-2xl glass-input border border-hairline flex flex-col items-center justify-center shrink-0">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Proof</span>
            <span className={`font-mono text-4xl font-semibold tabular-nums leading-none mt-1 ${scoreTone}`}>
              {score ?? '--'}
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Credibility Score
              </span>
              {result.overall_status && (
                <span className="px-2 py-0.5 rounded-md border border-brand-border bg-brand-soft font-mono text-[11px] text-brand">
                  {result.overall_status}
                </span>
              )}
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed max-w-2xl">
              {result.summary || 'Automated verification of live URLs, GitHub repositories, and public resume claims.'}
            </p>
          </div>
        </div>
        {showActions && (
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
            <ShareReportButton
              jobId={job?.jobId || job?._id}
              initialShareEnabled={job?.shareEnabled}
              initialShareToken={job?.shareToken}
            />
            <ExportReportButton job={job} />
          </div>
        )}
      </div>

      <section className="glass-surface rounded-2xl overflow-hidden">
        <div className="h-11 px-5 border-b border-hairline glass-elevated flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            Live URL Reachability ({linkChecks.length})
          </span>
        </div>
        {linkChecks.length === 0 ? (
          <p className="p-5 text-sm text-ink-muted">No URLs detected on this resume.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-hairline font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">URL</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {linkChecks.map((link, idx) => {
                  const code = Number(link.statusCode || link.httpStatus);
                  const ok = code >= 200 && code < 400 || String(link.status || '').toLowerCase().includes('ok');
                  const statusLabel = link.status || (code ? `${code}` : 'Checked');
                  return (
                    <tr key={`${link.url}-${idx}`} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors duration-150">
                      <td className="px-5 py-3">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-[12px] text-ink hover:text-brand transition-colors duration-150 break-all"
                        >
                          <span>{link.url}</span>
                          <ExternalLink size={12} className="shrink-0 text-ink-muted" />
                        </a>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border font-mono text-[11px] font-medium whitespace-nowrap ${
                            ok
                              ? 'bg-success-soft border-success/35 text-success'
                              : 'bg-danger-soft border-danger/35 text-danger'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-[12px] tabular-nums text-ink-muted whitespace-nowrap">
                        {link.latencyMs != null ? `${link.latencyMs}ms` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
          GitHub Repository Audits ({githubAudits.length})
        </span>
        {githubAudits.length === 0 ? (
          <div className="glass-surface rounded-2xl p-5 text-sm text-ink-muted">
            No GitHub repositories detected for auditing.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {githubAudits.map((repo, idx) => {
              const exists = repo.exists !== false;
              const stackMatch = repo.stack_match ?? repo.stackMatch;
              return (
                <div key={`${repo.repo || repo.name}-${idx}`} className="glass-surface rounded-2xl p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <GitBranch size={15} className="text-brand shrink-0" />
                      <span className="font-mono text-[13px] font-medium text-ink truncate">
                        {repo.repo || repo.name || repo.url || `Repository ${idx + 1}`}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md border font-mono text-[10.5px] shrink-0 ${
                        exists
                          ? 'bg-success-soft border-success/35 text-success'
                          : 'bg-danger-soft border-danger/35 text-danger'
                      }`}
                    >
                      {exists ? 'Live' : 'Missing'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                    {stackMatch && (
                      <span className="px-2 py-0.5 rounded-md bg-brand-soft border border-brand-border text-brand">
                        {getStoredSafeString(stackMatch)}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md glass-input text-ink-secondary">
                      README: {repo.hasReadme ?? repo.readme ? 'Present' : 'Missing'}
                    </span>
                    {repo.lastCommit && (
                      <span className="px-2 py-0.5 rounded-md glass-input text-ink-muted tabular-nums">
                        {repo.lastCommit}
                      </span>
                    )}
                  </div>
                  {Array.isArray(repo.languages) && repo.languages.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {repo.languages.map((lang) => (
                        <span key={lang} className="px-2 py-0.5 rounded-md border border-hairline font-mono text-[10.5px] text-ink-secondary">
                          {lang}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            Public Claims & Certifications ({publicClaims.length})
          </span>
          <div className="inline-flex items-center p-0.5 rounded-[10px] glass-surface">
            {['All', 'Verified', 'Mismatch', 'Unverifiable'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setClaimFilter(f)}
                className={`px-2.5 py-1 rounded-[8px] text-xs font-medium cursor-pointer transition-colors duration-150 ${
                  claimFilter === f ? 'glass-elevated text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        {filteredClaims.length === 0 ? (
          <div className="glass-surface rounded-2xl p-5 text-sm text-ink-muted">
            No claims match the selected filter.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredClaims.map((item, idx) => {
              const st = String(item.status || '').toLowerCase();
              const isVerified = st.includes('verif') && !st.includes('unverif');
              const isMismatch = st.includes('mismatch') || st.includes('false');
              const Icon = isVerified ? CheckCircle2 : isMismatch ? AlertCircle : AlertTriangle;
              const tone = isVerified
                ? 'bg-success-soft border-success/35 text-success'
                : isMismatch
                ? 'bg-danger-soft border-danger/35 text-danger'
                : 'bg-warning-soft border-warning/35 text-warning';
              const citations = Array.isArray(item.citations) ? item.citations : [];

              return (
                <div key={idx} className="glass-surface rounded-2xl p-5 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-[14px] font-medium text-ink leading-relaxed">{item.claim}</p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-mono text-[10.5px] shrink-0 ${tone}`}>
                      <Icon size={11} />
                      {item.status || 'Checked'}
                    </span>
                  </div>
                  {item.evidence && (
                    <p className="text-[13px] text-ink-secondary leading-relaxed">{item.evidence}</p>
                  )}
                  {citations.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {citations.map((cite, cIdx) => {
                        const url = typeof cite === 'string' ? cite : cite.url;
                        const title = typeof cite === 'string' ? cite : cite.title || cite.url;
                        return (
                          <a
                            key={cIdx}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-brand hover:underline"
                          >
                            <span className="truncate max-w-[260px]">{title}</span>
                            <ExternalLink size={10} />
                          </a>
                        );
                      })}
                    </div>
                  )}
                  {item.recruiter_fix && (
                    <div className="rounded-xl bg-brand-soft border border-brand-border/60 px-3.5 py-2 text-[12.5px] text-ink">
                      <span className="font-mono text-[10.5px] uppercase tracking-wider text-brand mr-2">
                        Recruiter Fix
                      </span>
                      {item.recruiter_fix}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ProofAuditorPage() {
  const { user, updateCredits, getCurrentUser } = useAuth();
  const location = useLocation();
  const [source, setSource] = useState(
    location.state?.initialImage ? { file: null, url: location.state.initialImage, name: 'Vault Resume', size: null } : null
  );
  const [trackName, setTrackName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [activeJobId, setActiveJobId] = useState(location.state?.jobId || null);
  const [selectedReport, setSelectedReport] = useState(location.state?.data || null);
  const [history, setHistory] = useState([]);

  const loadHistory = async () => {
    try {
      const payload = await getProofAuditHistory();
      setHistory(Array.isArray(payload?.data) ? payload.data : []);
    } catch {
      return;
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const stream = useJobStream(activeJobId, {
    onComplete: (job) => {
      setSelectedReport(job);
      loadHistory();
      if (getCurrentUser) getCurrentUser();
    },
    onFail: () => {
      if (getCurrentUser) getCurrentUser();
    },
  });

  const handleRunAudit = async () => {
    if (!source?.file && !source?.url) {
      setSubmitError('Please upload a resume image or select one from your Vault.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    setSelectedReport(null);
    try {
      const payload = await triggerProofAudit({
        resumeImage: source.file || undefined,
        resumeImageUrl: source.url || undefined,
        trackName: trackName.trim() || undefined,
      });
      if (payload?.remainingCredits != null) updateCredits(payload.remainingCredits);
      const jobId = payload?.jobId || payload?.data?.jobId || payload?.data?._id;
      if (jobId) {
        setActiveJobId(jobId);
      } else if (payload?.data?.result) {
        setSelectedReport(payload.data);
        loadHistory();
      }
    } catch (err) {
      setSubmitError(err.message || 'Could not start proof audit.');
    } finally {
      setSubmitting(false);
    }
  };

  const outOfCredits = user && !user.isPro && (user.credits ?? 0) <= 0;
  const activeReport = selectedReport || (stream.status === 'COMPLETED' ? stream.jobData : null);

  return (
    <div className="flex flex-col gap-7 pb-12">
      <header className="flex flex-col gap-1.5 border-b border-hairline pb-6">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-brand">
          <ShieldCheck size={13} />
          <span>Core Audit</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-ink">
          Proof Auditor
        </h1>
        <p className="text-sm text-ink-secondary leading-relaxed max-w-2xl">
          Verifies live URLs, GitHub stack alignment, and public claims so recruiters never click a dead link.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <ResumeSourcePicker
            label="Resume Image"
            value={source}
            onChange={setSource}
            showTrackName
            trackName={trackName}
            onTrackNameChange={setTrackName}
            disabled={submitting || outOfCredits}
          />
          {submitError && <p className="text-xs text-danger">{submitError}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-muted">
              Verifies live URLs, GitHub stack alignment, and public claims
            </span>
            {outOfCredits ? (
              <GlassButton as={Link} to="/upgrade" variant="primary" size="sm">
                Upgrade to Pro ($25)
              </GlassButton>
            ) : (
              <PixelGenerateButton
                mode="ats"
                label="Run Proof Audit"
                loadingLabel="Starting audit..."
                isLoading={submitting || stream.isStreaming}
                onClick={handleRunAudit}
              />
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <LiveAgentPipeline
            steps={stream.nodeProgress}
            defaultSteps={PROOF_STEPS}
            status={stream.status}
            metrics={stream.metrics}
          />
        </div>
      </div>

      {stream.status === 'FAILED' && (
        <JobErrorRefundNotice
          error={stream.error}
          inputMeta={stream.inputMeta}
          onRetry={handleRunAudit}
        />
      )}

      {activeReport && <ProofAuditReportBody job={activeReport} />}

      {history.length > 0 && (
        <section className="flex flex-col gap-3 pt-4 border-t border-hairline">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            <History size={13} />
            <span>Recent Proof Audits</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.map((item) => (
              <button
                key={item._id || item.jobId}
                type="button"
                onClick={() => {
                  setActiveJobId(null);
                  setSelectedReport(item);
                }}
                className="glass-surface-hover rounded-2xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">
                    {item.inputMeta?.trackName || 'Proof Audit'}
                  </p>
                  <p className="font-mono text-[11px] text-ink-muted tabular-nums mt-0.5">
                    {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold tabular-nums text-success shrink-0">
                  {item.result?.credibility_score != null ? `${item.result.credibility_score}%` : item.status}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
