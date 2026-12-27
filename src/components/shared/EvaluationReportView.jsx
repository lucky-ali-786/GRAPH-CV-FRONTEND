import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, AlignLeft, FileText, Terminal, CheckCircle2, AlertTriangle } from 'lucide-react';
import { getStoredSafeString } from '../../lib/graphcvV2Utils';
import ShareReportButton from './ShareReportButton';
import ExportReportButton from './ExportReportButton';
import { EASE_SILKY } from '../../lib/motion';

const DIMENSION_LABELS = [
  { key: 'ats_compliance', alt: 'ats', label: 'ATS Compliance' },
  { key: 'evidence_density', alt: 'impact', label: 'Evidence Density' },
  { key: 'technical_depth', alt: 'depth', label: 'Technical Depth' },
  { key: 'visual_layout', alt: 'clarity', label: 'Visual Layout' },
];

export default function EvaluationReportView({ job, showActions = true }) {
  const [previewMode, setPreviewMode] = useState('image');
  const result = job?.result || {};
  const scoreValue = result.overall_score;
  const scoreColor =
    scoreValue >= 80 ? 'text-success' : scoreValue >= 60 ? 'text-warning' : scoreValue != null ? 'text-danger' : 'text-ink-secondary';

  const det = result.deterministic_metrics || null;
  const dims = result.dimensions || null;
  const linearPreview = result.linear_ats_preview || null;
  const layoutRisks = Array.isArray(result.layout_risks) ? result.layout_risks : [];
  const verifiedSkills = Array.isArray(result.verified_skills) ? result.verified_skills : [];
  const missingSkills = Array.isArray(result.missing_mandatory_skills) ? result.missing_mandatory_skills : [];
  const actionPlan = Array.isArray(result.priority_action_plan) ? result.priority_action_plan : [];
  const criticalFlags = Array.isArray(result.critical_flags) ? result.critical_flags : [];

  const detTiles = det
    ? [
        {
          label: 'Quantified Bullets',
          value: det.quantified_bullets_pct != null ? `${det.quantified_bullets_pct}%` : det.quantified_ratio != null ? `${det.quantified_ratio}%` : '—',
        },
        {
          label: 'Avg Words / Bullet',
          value: det.avg_words_per_bullet != null ? String(det.avg_words_per_bullet) : '—',
        },
        {
          label: 'Repeated Verbs',
          value: det.repeated_verbs_count != null ? String(det.repeated_verbs_count) : Array.isArray(det.repeated_verbs) ? String(det.repeated_verbs.length) : '0',
        },
        {
          label: 'Buzzwords Flagged',
          value: det.buzzwords_count != null ? String(det.buzzwords_count) : Array.isArray(det.buzzwords_flagged) ? String(det.buzzwords_flagged.length) : '0',
        },
      ]
    : [];

  const dimensionRows = dims
    ? DIMENSION_LABELS.map((item) => {
        const raw = dims[item.key] ?? dims[item.alt];
        const value = typeof raw === 'object' && raw != null ? Number(raw.score ?? raw.value) : Number(raw);
        return {
          label: item.label,
          value: Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : null,
        };
      }).filter((row) => row.value != null)
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="glass-surface rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
          <div className="w-24 h-24 rounded-2xl glass-input border border-hairline flex flex-col items-center justify-center shrink-0">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              ATS
            </span>
            <span className={`font-mono text-4xl font-semibold tracking-[-0.03em] tabular-nums leading-none mt-1 ${scoreColor}`}>
              {scoreValue ?? '--'}
            </span>
          </div>
          <div className="min-w-0 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Overall ATS Score
              </span>
              {result.final_fit && (
                <span className="px-2 py-0.5 rounded-md border border-brand-border bg-brand-soft font-mono text-[11px] font-medium text-brand">
                  {result.final_fit}
                </span>
              )}
            </div>
            <p className="text-[14px] text-ink-secondary leading-relaxed max-w-2xl">
              {result.executive_summary || result.error || 'Summary pending generation.'}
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

      {detTiles.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {detTiles.map((tile) => (
            <div key={tile.label} className="glass-surface rounded-2xl p-4 flex flex-col gap-1.5">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                {tile.label}
              </span>
              <span className="font-mono text-2xl font-semibold tabular-nums text-ink leading-none">
                {tile.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {dimensionRows.length > 0 && (
        <div className="glass-surface rounded-2xl p-5 flex flex-col gap-3.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            4-Dimension Breakdown
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {dimensionRows.map((row) => (
              <div key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] text-ink-secondary">{row.label}</span>
                  <span className="font-mono text-[12px] font-medium tabular-nums text-ink">
                    {row.value}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-hairline overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: row.value / 100 }}
                    transition={{ duration: 0.4, ease: EASE_SILKY }}
                    className={`h-full w-full origin-left rounded-full ${
                      row.value >= 80 ? 'bg-success' : row.value >= 60 ? 'bg-brand' : 'bg-warning'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="glass-surface rounded-2xl overflow-hidden flex flex-col">
            <div className="min-h-11 px-4 py-2 border-b border-hairline glass-elevated flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
                {previewMode === 'linear' ? <Terminal size={13} /> : <FileText size={13} />}
                <span>{previewMode === 'linear' ? 'Linear ATS Parse' : 'Human Resume View'}</span>
              </span>
              {linearPreview && (
                <div className="inline-flex items-center p-0.5 rounded-[10px] glass-input">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('image')}
                    className={`px-2.5 py-1 rounded-[8px] text-[11.5px] font-medium cursor-pointer transition-colors duration-150 ${
                      previewMode === 'image' ? 'glass-elevated text-ink' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    Image
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('linear')}
                    className={`px-2.5 py-1 rounded-[8px] text-[11.5px] font-medium cursor-pointer transition-colors duration-150 ${
                      previewMode === 'linear' ? 'glass-elevated text-ink' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    ATS Text
                  </button>
                </div>
              )}
            </div>
            <div className="p-3 bg-canvas/60 max-h-[52vh] overflow-y-auto">
              {previewMode === 'linear' && linearPreview ? (
                <pre className="font-mono text-[11.5px] leading-[1.65] text-ink-secondary whitespace-pre-wrap p-2">
                  {typeof linearPreview === 'string' ? linearPreview : JSON.stringify(linearPreview, null, 2)}
                </pre>
              ) : job?.resumeLinkUsed ? (
                <img
                  src={job.resumeLinkUsed}
                  alt="Submitted resume"
                  className="w-full h-auto object-contain rounded-xl"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <p className="text-xs text-ink-muted p-6 text-center">Resume image unavailable.</p>
              )}
            </div>
          </div>

          {layoutRisks.length > 0 && (
            <div className="glass-surface rounded-2xl border-warning/30 p-5 flex flex-col gap-2.5">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-warning">
                <AlertTriangle size={13} strokeWidth={1.9} />
                <span>Layout Risks</span>
              </div>
              <ul className="flex flex-col gap-2">
                {layoutRisks.map((risk, idx) => (
                  <li
                    key={idx}
                    className="text-[13px] text-ink-secondary leading-relaxed rounded-xl bg-warning-soft border border-warning/20 px-3 py-2"
                  >
                    {getStoredSafeString(risk)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          {(verifiedSkills.length > 0 || missingSkills.length > 0) && (
            <div className="glass-surface rounded-2xl p-5 flex flex-col gap-4">
              {verifiedSkills.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-success">
                    Verified Skills ({verifiedSkills.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {verifiedSkills.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-success-soft border border-success/30 font-mono text-[11px] text-success"
                      >
                        <CheckCircle2 size={10} strokeWidth={2.2} />
                        {getStoredSafeString(skill)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {missingSkills.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-warning">
                    Missing Mandatory Skills ({missingSkills.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {missingSkills.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-warning-soft border border-warning/30 font-mono text-[11px] text-warning"
                      >
                        {getStoredSafeString(skill)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {actionPlan.length > 0 && (
            <div className="glass-surface rounded-2xl p-5 flex flex-col gap-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
                Priority Action Plan
              </span>
              <ol className="flex flex-col gap-2.5">
                {actionPlan.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-[13.5px] text-ink leading-relaxed">
                    <span className="font-mono text-[11px] font-medium tabular-nums text-brand bg-brand-soft border border-brand-border/60 rounded-md px-1.5 py-0.5 shrink-0 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{getStoredSafeString(step)}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {criticalFlags.length > 0 && (
            <div className="glass-surface rounded-2xl border-danger/25 p-5 flex flex-col gap-2.5">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-danger">
                <ShieldAlert size={13} strokeWidth={1.9} />
                <span>Flagged Gaps</span>
              </div>
              <div className="flex flex-col gap-2">
                {criticalFlags.map((flag, idx) => (
                  <p
                    key={idx}
                    className="text-[13px] text-ink-secondary leading-relaxed bg-canvas/45 border border-danger/20 rounded-xl p-3"
                  >
                    {getStoredSafeString(flag)}
                  </p>
                ))}
              </div>
            </div>
          )}

          {job?.jd && previewMode === 'image' && (
            <div className="glass-surface rounded-2xl overflow-hidden">
              <div className="h-10 px-4 border-b border-hairline glass-elevated flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
                <AlignLeft size={13} />
                <span>Job Description Image</span>
              </div>
              <div className="p-3 bg-canvas/60 max-h-60 overflow-y-auto">
                <img
                  src={job.jd}
                  alt="Target job description"
                  className="w-full h-auto object-contain rounded-xl"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
