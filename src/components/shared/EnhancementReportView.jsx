import React, { useState } from 'react';
import { Copy, Check, CheckCircle2, Lightbulb, AlertCircle } from 'lucide-react';
import { parseBoldSegments, getStoredSafeString } from '../../lib/graphcvV2Utils';
import ShareReportButton from './ShareReportButton';
import ExportReportButton from './ExportReportButton';
import GlassButton from '../ui/GlassButton';

function BoldText({ text }) {
  const segments = parseBoldSegments(text);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.bold ? (
          <strong key={idx} className="font-semibold text-ink">
            {seg.text}
          </strong>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
}

export default function EnhancementReportView({ job, showActions = true }) {
  const result = job?.result || {};
  const bulletDiffs = Array.isArray(result.bullet_diffs) ? result.bullet_diffs : [];
  const latexSnippets =
    result.latex_snippets && typeof result.latex_snippets === 'object' ? result.latex_snippets : null;
  const hasDiffs = bulletDiffs.length > 0;
  const hasLatex = Boolean(latexSnippets && Object.values(latexSnippets).some(Boolean));

  const [tab, setTab] = useState(hasDiffs ? 'diffs' : 'upgrades');
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      return;
    }
  };

  const reframeable = Array.isArray(result.reframeable_skills) ? result.reframeable_skills : [];
  const trueGaps = Array.isArray(result.true_skill_gaps) ? result.true_skill_gaps : [];

  const sections = [
    { title: 'Experience upgrades', data: result.experience_upgrades },
    { title: 'Project upgrades', data: result.project_upgrades },
    { title: 'Achievement upgrades', data: result.achievement_upgrades },
  ];

  const latexEntries = latexSnippets
    ? [
        { key: 'experience', label: 'Experience', code: latexSnippets.experience || latexSnippets.Experience },
        { key: 'projects', label: 'Projects', code: latexSnippets.projects || latexSnippets.Projects },
        { key: 'achievements', label: 'Achievements', code: latexSnippets.achievements || latexSnippets.Achievements },
      ].filter((e) => Boolean(e.code))
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="glass-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[12px] glass-input">
          {hasDiffs && (
            <button
              type="button"
              onClick={() => setTab('diffs')}
              className={`px-3 py-1.5 rounded-[9px] text-xs font-medium cursor-pointer transition-colors duration-150 ${
                tab === 'diffs' ? 'glass-elevated text-ink' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Before / After Diffs
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab('upgrades')}
            className={`px-3 py-1.5 rounded-[9px] text-xs font-medium cursor-pointer transition-colors duration-150 ${
              tab === 'upgrades' ? 'glass-elevated text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Skill Gaps & Upgrades
          </button>
          {hasLatex && (
            <button
              type="button"
              onClick={() => setTab('latex')}
              className={`px-3 py-1.5 rounded-[9px] text-xs font-medium cursor-pointer transition-colors duration-150 ${
                tab === 'latex' ? 'glass-elevated text-ink' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Overleaf LaTeX
            </button>
          )}
        </div>

        {showActions && (
          <div className="flex items-center gap-2">
            <ShareReportButton
              jobId={job?.jobId || job?._id}
              initialShareEnabled={job?.shareEnabled}
              initialShareToken={job?.shareToken}
            />
            <ExportReportButton job={job} />
          </div>
        )}
      </div>

      {tab === 'diffs' && hasDiffs && (
        <div className="flex flex-col gap-3">
          {bulletDiffs.map((diff, idx) => {
            const key = `diff-${idx}`;
            const plainRewrite = String(diff.rewritten || '').replace(/\*\*/g, '');
            return (
              <div key={key} className="glass-surface rounded-2xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    {diff.section || `Bullet ${String(idx + 1).padStart(2, '0')}`}
                  </span>
                  <GlassButton
                    variant="secondary"
                    size="xs"
                    onClick={() => handleCopy(plainRewrite, key)}
                    className="!h-7 !px-2.5 !text-xs"
                  >
                    {copiedKey === key ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                    <span>{copiedKey === key ? 'Copied' : 'Copy Bullet'}</span>
                  </GlassButton>
                </div>
                {diff.original && (
                  <p className="text-[13.5px] text-ink-muted line-through leading-relaxed">
                    {diff.original}
                  </p>
                )}
                <p className="text-[14px] text-ink leading-relaxed rounded-xl bg-success-soft/50 border border-success/25 px-3.5 py-2.5">
                  <BoldText text={diff.rewritten} />
                </p>
                {diff.reason && (
                  <p className="text-[12.5px] text-ink-secondary leading-relaxed">
                    {diff.reason}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'upgrades' && (
        <div className="flex flex-col gap-6">
          {(reframeable.length > 0 || trueGaps.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-surface rounded-2xl border-warning/30 p-5 flex flex-col gap-2.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-warning">
                  Reframeable from Existing Work
                </span>
                {reframeable.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {reframeable.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md bg-warning-soft border border-warning/30 font-mono text-[11px] text-warning"
                      >
                        {getStoredSafeString(item)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted">No reframeable skills flagged.</p>
                )}
              </div>

              <div className="glass-surface rounded-2xl border-danger/25 p-5 flex flex-col gap-2.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-danger flex items-center gap-1.5">
                  <AlertCircle size={12} />
                  True Skill Gaps (Zero Fabrication)
                </span>
                {trueGaps.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {trueGaps.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md bg-danger-soft border border-danger/25 font-mono text-[11px] text-danger"
                      >
                        {getStoredSafeString(item)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted">No true gaps detected.</p>
                )}
              </div>
            </div>
          )}

          {result.general_ats_advice && (
            <div className="glass-surface rounded-2xl p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-warning">
                <Lightbulb size={13} strokeWidth={1.8} />
                <span>ATS Notes</span>
              </div>
              <p className="text-[13.5px] text-ink-secondary leading-relaxed">
                {result.general_ats_advice}
              </p>
            </div>
          )}

          {sections.map((section) => (
            <section key={section.title} className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-ink whitespace-nowrap">
                  {section.title}
                </h2>
                <div className="flex-1 h-px bg-hairline" />
              </div>
              <div className="flex flex-col gap-2.5">
                {Array.isArray(section.data) && section.data.length > 0 ? (
                  section.data.map((item, idx) => (
                    <div key={idx} className="glass-surface p-4 rounded-2xl flex gap-3 items-start">
                      <CheckCircle2 size={16} strokeWidth={1.75} className="text-success shrink-0 mt-0.5" />
                      <p className="text-[14px] leading-relaxed text-ink">
                        <BoldText text={getStoredSafeString(item).replace(/<\/?(strong|b)>/gi, '**')} />
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-[13px] text-ink-muted">No items generated for this section.</p>
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      {tab === 'latex' && hasLatex && (
        <div className="flex flex-col gap-4">
          {latexEntries.map((entry) => {
            const key = `latex-${entry.key}`;
            return (
              <div key={key} className="glass-surface rounded-2xl overflow-hidden">
                <div className="h-11 px-4 border-b border-hairline glass-elevated flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
                    {entry.label}
                  </span>
                  <GlassButton
                    variant="secondary"
                    size="xs"
                    onClick={() => handleCopy(entry.code, key)}
                    className="!h-7 !px-2.5 !text-xs"
                  >
                    {copiedKey === key ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                    <span>{copiedKey === key ? 'Copied' : 'Copy LaTeX'}</span>
                  </GlassButton>
                </div>
                <pre className="p-4 bg-[#0A0D13] text-[#CBD5E1] font-mono text-[12px] leading-[1.65] overflow-x-auto whitespace-pre-wrap">
                  {entry.code}
                </pre>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
