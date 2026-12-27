import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { GitCompareArrows, CheckCircle2, AlertTriangle, History } from 'lucide-react';
import { triggerVersionCompare, getComparisonHistory } from '../services/graphcvApi';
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
import { EASE_SILKY } from '../lib/motion';

const COMPARE_STEPS = ['Deterministic Diff', 'Deep Diff Analyst', 'Verdict Synthesizer'];

export function VersionCompareReportBody({ job, showActions = true }) {
  const result = job?.result || {};
  const delta = Number(result.score_delta);
  const hasDelta = Number.isFinite(delta);
  const det = result.deterministic_deltas || {};
  const dims = result.dimension_deltas || {};
  const improvements = Array.isArray(result.improvements) ? result.improvements : [];
  const regressions = Array.isArray(result.regressions) ? result.regressions : [];
  const skillsAdded = Array.isArray(det.skills_added) ? det.skills_added : [];
  const skillsDropped = Array.isArray(det.skills_dropped) ? det.skills_dropped : [];

  const dimRows = [
    { key: 'ats', label: 'ATS' },
    { key: 'impact', label: 'Impact' },
    { key: 'clarity', label: 'Clarity' },
    { key: 'depth', label: 'Depth' },
  ]
    .map((item) => {
      const entry = dims[item.key] || {};
      return {
        label: item.label,
        a: Number(entry.a ?? entry.versionA ?? 0),
        b: Number(entry.b ?? entry.versionB ?? 0),
      };
    })
    .filter((r) => r.a > 0 || r.b > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="glass-surface rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-brand-soft border border-brand-border font-mono text-[11px] font-medium text-brand">
              {result.winner || 'Comparison Complete'}
            </span>
            {hasDelta && (
              <span
                className={`px-2 py-0.5 rounded-md border font-mono text-[11px] font-medium tabular-nums ${
                  delta >= 0
                    ? 'bg-success-soft border-success/35 text-success'
                    : 'bg-danger-soft border-danger/35 text-danger'
                }`}
              >
                {delta > 0 ? `+${delta}` : delta} pts
              </span>
            )}
            {result.score_a != null && result.score_b != null && (
              <span className="font-mono text-sm font-semibold tabular-nums text-ink ml-1">
                {result.score_a} → {result.score_b}
              </span>
            )}
          </div>
          <p className="text-sm text-ink-secondary leading-relaxed max-w-2xl">
            {result.summary || 'Deterministic and qualitative diff comparing Version A against Version B.'}
          </p>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-surface rounded-2xl p-4 flex flex-col gap-1">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
            Quantified Bullets
          </span>
          <span className="font-mono text-lg font-semibold tabular-nums text-ink">
            {det.quantified_bullets || '—'}
          </span>
        </div>
        <div className="glass-surface rounded-2xl p-4 flex flex-col gap-1">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
            Avg Words / Bullet
          </span>
          <span className="font-mono text-lg font-semibold tabular-nums text-ink">
            {det.avg_words_per_bullet || '—'}
          </span>
        </div>
        <div className="glass-surface rounded-2xl p-4 flex flex-col gap-1.5">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-success">
            Skills Added ({skillsAdded.length})
          </span>
          <div className="flex flex-wrap gap-1">
            {skillsAdded.length > 0 ? (
              skillsAdded.map((s, i) => (
                <span key={i} className="px-2 py-0.5 rounded bg-success-soft border border-success/30 font-mono text-[10.5px] text-success">
                  {getStoredSafeString(s)}
                </span>
              ))
            ) : (
              <span className="text-xs text-ink-muted">None</span>
            )}
          </div>
        </div>
        <div className="glass-surface rounded-2xl p-4 flex flex-col gap-1.5">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-warning">
            Skills Dropped ({skillsDropped.length})
          </span>
          <div className="flex flex-wrap gap-1">
            {skillsDropped.length > 0 ? (
              skillsDropped.map((s, i) => (
                <span key={i} className="px-2 py-0.5 rounded bg-warning-soft border border-warning/30 font-mono text-[10.5px] text-warning">
                  {getStoredSafeString(s)}
                </span>
              ))
            ) : (
              <span className="text-xs text-ink-muted">None</span>
            )}
          </div>
        </div>
      </div>

      {dimRows.length > 0 && (
        <div className="glass-surface rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
              4-Dimension Delta Bars
            </span>
            <div className="flex items-center gap-3 font-mono text-[10.5px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-ink-muted/50" /> Version A
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-brand" /> Version B
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-3.5">
            {dimRows.map((row) => (
              <div key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-ink-secondary">{row.label}</span>
                  <span className="tabular-nums text-ink">
                    {row.a}% → {row.b}%
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="h-1.5 w-full rounded-full bg-hairline overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.min(1, row.a / 100) }}
                      transition={{ duration: 0.35, ease: EASE_SILKY }}
                      className="h-full w-full origin-left bg-ink-muted/55 rounded-full"
                    />
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-hairline overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.min(1, row.b / 100) }}
                      transition={{ duration: 0.42, ease: EASE_SILKY }}
                      className="h-full w-full origin-left bg-brand rounded-full"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-surface rounded-2xl border-success/25 p-5 flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-success">
            <CheckCircle2 size={13} />
            Improvements ({improvements.length})
          </span>
          {improvements.length === 0 ? (
            <p className="text-xs text-ink-muted">No improvements listed.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {improvements.map((item, idx) => (
                <li key={idx} className="text-[13.5px] text-ink leading-relaxed flex items-start gap-2">
                  <CheckCircle2 size={14} className="text-success shrink-0 mt-1" />
                  <span>{getStoredSafeString(item)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass-surface rounded-2xl border-warning/30 p-5 flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-warning">
            <AlertTriangle size={13} />
            Regressions ({regressions.length})
          </span>
          {regressions.length === 0 ? (
            <p className="text-xs text-ink-muted">No regressions detected in Version B.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {regressions.map((item, idx) => (
                <li key={idx} className="text-[13.5px] text-ink leading-relaxed flex items-start gap-2">
                  <AlertTriangle size={14} className="text-warning shrink-0 mt-1" />
                  <span>{getStoredSafeString(item)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VersionComparePage() {
  const { user, updateCredits, getCurrentUser } = useAuth();
  const location = useLocation();
  const [sourceA, setSourceA] = useState(null);
  const [sourceB, setSourceB] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [jdText, setJdText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [activeJobId, setActiveJobId] = useState(location.state?.jobId || null);
  const [selectedReport, setSelectedReport] = useState(location.state?.data || null);
  const [history, setHistory] = useState([]);

  const loadHistory = async () => {
    try {
      const payload = await getComparisonHistory();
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

  const canCompare = Boolean((sourceA?.file || sourceA?.url) && (sourceB?.file || sourceB?.url));
  const outOfCredits = user && !user.isPro && (user.credits ?? 0) <= 0;
  const activeReport = selectedReport || (stream.status === 'COMPLETED' ? stream.jobData : null);

  const handleCompare = async () => {
    if (!canCompare) return;
    setSubmitting(true);
    setSubmitError(null);
    setSelectedReport(null);
    try {
      const payload = await triggerVersionCompare({
        resumeImageA: sourceA.file || undefined,
        resumeImageUrlA: sourceA.url || undefined,
        resumeImageB: sourceB.file || undefined,
        resumeImageUrlB: sourceB.url || undefined,
        targetRole: targetRole.trim() || undefined,
        jdText: jdText.trim() || undefined,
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
      setSubmitError(err.message || 'Unable to start version comparison.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-7 pb-12">
      <header className="flex flex-col gap-1.5 border-b border-hairline pb-6">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-brand">
          <GitCompareArrows size={13} />
          <span>Strategy & Prep</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-ink">
          Version Compare
        </h1>
        <p className="text-sm text-ink-secondary leading-relaxed max-w-2xl">
          Measure exact metric gains, newly added skills, and accidental regressions between two resume versions.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ResumeSourcePicker
          label="Version A (Previous)"
          value={sourceA}
          onChange={setSourceA}
          disabled={submitting || outOfCredits}
        />
        <ResumeSourcePicker
          label="Version B (Updated)"
          value={sourceB}
          onChange={setSourceB}
          disabled={submitting || outOfCredits}
        />
      </div>

      <div className="glass-surface rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        <div className="md:col-span-4 flex flex-col gap-1.5">
          <label className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
            Target Role (Optional)
          </label>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g., Backend Engineer Intern"
            className="glass-input h-10 rounded-[10px] px-3 text-sm placeholder:text-ink-muted"
          />
        </div>
        <div className="md:col-span-8 flex flex-col gap-1.5">
          <label className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
            Paste JD Text (Optional)
          </label>
          <textarea
            rows={2}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste job requirements to weigh Version A vs B alignment..."
            className="glass-input rounded-[10px] px-3 py-2 text-sm placeholder:text-ink-muted resize-y"
          />
        </div>
      </div>

      {submitError && <p className="text-xs text-danger">{submitError}</p>}

      <div className="flex flex-wrap items-center justify-end gap-3">
        {outOfCredits ? (
          <GlassButton as={Link} to="/upgrade" variant="primary" size="sm">
            Upgrade to Pro ($25)
          </GlassButton>
        ) : (
          <PixelGenerateButton
            mode="ats"
            label="Compare Versions A vs B"
            loadingLabel="Comparing..."
            disabled={!canCompare}
            isLoading={submitting || stream.isStreaming}
            onClick={handleCompare}
          />
        )}
      </div>

      {(activeJobId || stream.status) && (
        <LiveAgentPipeline
          steps={stream.nodeProgress}
          defaultSteps={COMPARE_STEPS}
          status={stream.status}
          metrics={stream.metrics}
        />
      )}

      {stream.status === 'FAILED' && (
        <JobErrorRefundNotice
          error={stream.error}
          inputMeta={stream.inputMeta}
          onRetry={handleCompare}
        />
      )}

      {activeReport && <VersionCompareReportBody job={activeReport} />}

      {history.length > 0 && (
        <section className="flex flex-col gap-3 pt-4 border-t border-hairline">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            <History size={13} />
            <span>Recent Comparisons</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.map((item) => {
              const delta = Number(item.result?.score_delta);
              return (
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
                      {item.result?.winner || 'Version Compare'}
                    </p>
                    <p className="font-mono text-[11px] text-ink-muted tabular-nums mt-0.5">
                      {formatRelativeTime(item.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                      delta >= 0 ? 'text-success' : 'text-warning'
                    }`}
                  >
                    {Number.isFinite(delta) ? `${delta > 0 ? '+' : ''}${delta} pts` : item.status}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
