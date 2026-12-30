import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Upload,
  X,
  ScanSearch,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FileCode2,
  Link2,
  Loader2,
} from 'lucide-react';
import { toolsApi } from '../services/api';
import { useJobQueue } from '../context/JobQueueContext';
import { useToast } from '../components/ui/ToastProvider';
import ResumePicker from '../components/ui/ResumePicker';
import ResumeProcessingStage from '../components/ui/ResumeProcessingStage';
import { AtsResultSkeleton } from '../components/ui/Skeleton';
import { GridBand, WorkspaceHeaderBand } from '../components/ui/GridLayout';
import GridButton from '../components/ui/GridButton';
import GridButtonGroup from '../components/ui/GridButtonGroup';

const ATS_DEFAULT_NODES = [
  'Reading Resume',
  'Analyzing Role',
  'Scoring Match',
  'Finalizing Report',
];

const MATRIX_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'matched', label: 'Matched' },
  { id: 'missing-mandatory', label: 'Missing Mandatory' },
  { id: 'skills-only', label: 'Skills-Only (Unproven)' },
  { id: 'missing-preferred', label: 'Missing Preferred' },
];

function ScoreRing({ score }) {
  const numeric = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (numeric / 100) * circumference;
  const strokeColor = numeric >= 78 ? '#3ECF8E' : numeric >= 58 ? '#F59E0B' : '#F43F5E';
  const textColor = numeric >= 78 ? 'text-[#3ECF8E]' : numeric >= 58 ? 'text-[#F59E0B]' : 'text-[#F43F5E]';

  return (
    <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
      <svg className="w-32 h-32 -rotate-90" viewBox="0 0 116 116" aria-hidden="true">
        <circle cx="58" cy="58" r={radius} fill="none" stroke="rgba(237,237,237,0.08)" strokeWidth="8" />
        <motion.circle
          cx="58"
          cy="58"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-mono text-3xl font-semibold tabular-nums leading-none ${textColor}`}>
          {numeric}
        </span>
        <span className="font-mono text-[10px] text-[#5C6963] mt-1">/ 100</span>
      </div>
    </div>
  );
}

export function AtsReportView({ result, resumeId }) {
  const [filter, setFilter] = useState('all');

  if (!result) return null;

  const subScores = result.sub_scores || result.weighted_scores || result.breakdown || {};
  const bars = [
    { label: 'Mandatory Skills (45%)', value: Number(subScores.mandatory_skills ?? subScores.mandatory ?? 0) },
    { label: 'Preferred & Domain (20%)', value: Number(subScores.preferred_domain ?? subScores.preferred ?? 0) },
    { label: 'Quantified Impact (20%)', value: Number(subScores.quantified_impact ?? subScores.impact ?? 0) },
    { label: 'Structure & Links (15%)', value: Number(subScores.structure_links ?? subScores.structure ?? 0) },
  ];

  const matrix = Array.isArray(result.keyword_matrix)
    ? result.keyword_matrix
    : Array.isArray(result.regex_matches)
    ? result.regex_matches
    : [];

  const filteredMatrix = matrix.filter((row) => {
    if (filter === 'all') return true;
    const status = String(row.status || '').toLowerCase();
    const priority = String(row.priority || '').toLowerCase();
    if (filter === 'matched') return status.includes('matched') && !status.includes('skills-only');
    if (filter === 'missing-mandatory') return status.includes('missing') && priority.includes('mandatory');
    if (filter === 'skills-only') return status.includes('skills-only') || status.includes('unproven');
    if (filter === 'missing-preferred') return status.includes('missing') && !priority.includes('mandatory');
    return true;
  });

  const diag = result.diagnostics || result.impact_diagnostics || {};
  const contactChecks = result.structure_checks || result.links_check || diag.links || {};
  const criticalFlags = Array.isArray(result.critical_flags) ? result.critical_flags : [];
  const priorityFixes = Array.isArray(result.priority_fixes)
    ? result.priority_fixes
    : Array.isArray(result.priority_action_plan)
    ? result.priority_action_plan
    : [];

  const fit = String(result.final_fit || 'Potential');
  const fitTone =
    fit.toLowerCase().includes('strong')
      ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
      : fit.toLowerCase().includes('reject') || fit.toLowerCase().includes('weak')
      ? 'bg-[#F43F5E]/15 border-[#F43F5E]/30 text-[#F43F5E]'
      : 'bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#F59E0B]';

  const enhancerHref = `/enhance?mode=jd-tailored${resumeId ? `&resumeId=${encodeURIComponent(resumeId)}` : ''}`;
  const latexHref = resumeId ? `/latex?resumeId=${encodeURIComponent(resumeId)}` : '/latex';
  const handoffState = resumeId ? { resumeId } : undefined;

  return (
    <div className="flex flex-col gap-5">
      <div className="glass-card rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center gap-6">
        <ScoreRing score={result.overall_score} />

        <div className="flex-1 min-w-0 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#EDEDED] truncate">
                  {result.role_title || result.jd_role_title || 'ATS Evaluation Report'}
                </h2>
                <span className={`px-2 py-0.5 rounded-md border font-mono text-[11px] font-medium ${fitTone}`}>
                  {fit}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#8E9994] mt-1 font-mono">
                {result.experience_required && <span>{result.experience_required}</span>}
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 text-[#3ECF8E] text-[10.5px]">
                  <CheckCircle2 size={11} strokeWidth={2} />
                  ATS Score Breakdown
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bars.map((bar) => (
              <div key={bar.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8E9994]">{bar.label}</span>
                  <span className="font-mono tabular-nums text-[#EDEDED] font-medium">
                    {Math.round(bar.value)}%
                  </span>
                </div>
                <div className="h-2 rounded-[3px] bg-white/[0.06] overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: Math.max(0, Math.min(1, bar.value / 100)) }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full w-full origin-left rounded-[3px] ${
                      bar.value >= 75 ? 'bg-[#3ECF8E]' : bar.value >= 50 ? 'bg-[#F59E0B]' : 'bg-[#F43F5E]'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="glass-card rounded-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 border-b border-white/[0.06] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h3 className="text-sm font-medium text-[#EDEDED]">Skill Match Matrix</h3>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#070A09] border border-white/[0.07] overflow-x-auto max-w-full">
            {MATRIX_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  filter === f.id
                    ? 'bg-[#3ECF8E] text-[#06130E] font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)]'
                    : 'text-[#8E9994] hover:text-[#EDEDED] hover:bg-white/[0.03]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredMatrix.length === 0 ? (
          <p className="p-6 text-xs text-[#5C6963]">No keyword rows match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                  <th className="px-5 py-3">Skill</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Count</th>
                  <th className="px-5 py-3">Aliases</th>
                  <th className="px-5 py-3">Sections Found</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {filteredMatrix.map((row, idx) => {
                  const st = String(row.status || '').toLowerCase();
                  const isSkillsOnly = st.includes('skills-only') || st.includes('unproven');
                  const isMatched = st.includes('matched') && !isSkillsOnly;
                  const badgeTone = isMatched
                    ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
                    : isSkillsOnly
                    ? 'bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#F59E0B]'
                    : 'bg-[#F43F5E]/15 border-[#F43F5E]/30 text-[#F43F5E]';

                  const aliases = Array.isArray(row.matched_aliases)
                    ? row.matched_aliases.join(', ')
                    : row.aliases || '—';
                  const sections = Array.isArray(row.sections_found)
                    ? row.sections_found.join(', ')
                    : row.sections || '—';

                  return (
                    <tr key={`${row.skill || row.name}-${idx}`} className="hover:bg-[#18201D]/60">
                      <td className="px-5 py-3 font-mono font-medium text-[#EDEDED] whitespace-nowrap">
                        {row.skill || row.name}
                      </td>
                      <td className="px-5 py-3 text-[#8E9994] whitespace-nowrap">
                        {row.category || '—'}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-md border font-mono text-[10.5px] ${badgeTone}`}>
                          {row.status || 'Checked'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-[#EDEDED]">
                        {row.count ?? row.occurrences ?? 0}
                      </td>
                      <td className="px-5 py-3 font-mono text-[11px] text-[#8E9994]">
                        {aliases || '—'}
                      </td>
                      <td className="px-5 py-3 font-mono text-[11px] text-[#8E9994]">
                        {sections || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card rounded-2xl p-4 flex flex-col gap-1">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
            Quantified Bullets
          </span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-[#EDEDED]">
            {diag.quantified_bullet_ratio != null ? `${diag.quantified_bullet_ratio}%` : diag.quantified_bullets_pct != null ? `${diag.quantified_bullets_pct}%` : '—'}
          </span>
        </div>
        <div className="glass-card rounded-2xl p-4 flex flex-col gap-1">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
            Strong Action Verbs
          </span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-[#EDEDED]">
            {diag.strong_action_verbs_count ?? diag.strong_verbs ?? '—'}
          </span>
        </div>
        <div className="glass-card rounded-2xl p-4 flex flex-col gap-1">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
            Passive Phrases
          </span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-[#F59E0B]">
            {Array.isArray(diag.passive_phrases) ? diag.passive_phrases.length : diag.passive_phrases_count ?? 0}
          </span>
        </div>
        <div className="glass-card rounded-2xl p-4 flex flex-col gap-2">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963] inline-flex items-center gap-1.5">
            <Link2 size={12} strokeWidth={1.65} />
            Contact Links Check
          </span>
          <div className="flex flex-wrap gap-1.5 font-mono text-[10.5px]">
            {['email', 'github', 'linkedin'].map((key) => {
              const present = Boolean(contactChecks[key] ?? contactChecks[`has_${key}`]);
              return (
                <span
                  key={key}
                  className={`px-1.5 py-0.5 rounded border capitalize ${
                    present
                      ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
                      : 'bg-[#070A09] border-white/[0.08] text-[#5C6963]'
                  }`}
                >
                  {key}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {criticalFlags.length > 0 && (
        <div className="glass-card rounded-2xl border-[#F43F5E]/25 p-5 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#F43F5E]">
            <AlertTriangle size={13} strokeWidth={1.65} />
            <span>Critical Flags</span>
          </div>
          <div className="flex flex-col gap-2">
            {criticalFlags.map((flag, idx) => (
              <p key={idx} className="glass-well rounded-xl px-3.5 py-2.5 text-xs text-[#EDEDED] leading-relaxed">
                {typeof flag === 'string' ? flag : flag.detail || JSON.stringify(flag)}
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="glass-card rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h3 className="text-base font-semibold text-[#EDEDED]">Executive Summary</h3>
          <p className="text-sm text-[#8E9994] leading-relaxed">
            {result.executive_summary || 'Evaluation complete.'}
          </p>
        </div>

        {priorityFixes.length > 0 && (
          <div className="flex flex-col gap-2.5 pt-4 border-t border-white/[0.06]">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#5C6963]">
              Top Priority Fixes
            </span>
            <ol className="flex flex-col gap-2">
              {priorityFixes.slice(0, 4).map((fix, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-[#EDEDED]">
                  <span className="font-mono text-[11px] tabular-nums text-[#3ECF8E] glass-well rounded-md px-1.5 py-0.5 shrink-0 mt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="leading-relaxed">
                    {typeof fix === 'string' ? fix : fix.action || fix.title || JSON.stringify(fix)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="pt-3 border-t border-white/[0.06] flex justify-end">
          <GridButtonGroup ariaLabel="Next steps after ATS evaluation" className="w-full sm:w-auto">
            <GridButton
              as={Link}
              to={latexHref}
              state={handoffState}
              variant="secondary"
              size="md"
              leftIcon={FileCode2}
              leftIconEffect="file"
              rightIcon={ArrowRight}
              rightIconEffect="nudge-right"
              className="flex-1 sm:flex-initial text-xs"
            >
              Fix these in LaTeX Studio
            </GridButton>
            <GridButton
              as={Link}
              to={enhancerHref}
              state={handoffState}
              variant="primary"
              size="md"
              rightIcon={ArrowRight}
              rightIconEffect="nudge-right"
              className="flex-1 sm:flex-initial text-xs"
            >
              Fix Missing Skills in JD Enhancer
            </GridButton>
          </GridButtonGroup>
        </div>
      </div>
    </div>
  );
}

export default function AtsEvaluatorPage() {
  const [searchParams] = useSearchParams();
  const preselectId = searchParams.get('resumeId') || '';

  const { jobs, enqueueJob } = useJobQueue();
  const { toast } = useToast();

  const [resumePick, setResumePick] = useState({ resumeId: preselectId || null, resume: null, file: null, name: '' });
  const [jdFile, setJdFile] = useState(null);
  const [jdPreview, setJdPreview] = useState('');
  const [draggingJd, setDraggingJd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [formError, setFormError] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());
  const jdInputRef = useRef(null);

  const atsJobs = jobs.filter((item) => item.type === 'ats-evaluation');
  const activeRun = atsJobs.find((item) => item.jobId === selectedJobId) || atsJobs[0] || null;
  const activeRunIsLive = Boolean(activeRun && activeRun.status !== 'COMPLETED' && activeRun.status !== 'FAILED');
  const activeRunIsFailure = Boolean(activeRun && activeRun.status === 'FAILED');

  useEffect(() => {
    if (!activeRunIsLive) return undefined;
    const timer = setInterval(() => setNowMs(Date.now()), 250);
    return () => clearInterval(timer);
  }, [activeRunIsLive]);

  useEffect(() => {
    if (!jdFile) {
      setJdPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(jdFile);
    setJdPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [jdFile]);

  const handleRun = async () => {
    setFormError('');
    if (!resumePick.resumeId && !resumePick.file) {
      setFormError('Select a resume from Profile or upload a resume image.');
      return;
    }
    if (!jdFile) {
      setFormError('Upload a job description image to evaluate.');
      return;
    }

    setSubmitting(true);

    try {
      const labelName = resumePick.name || resumePick.resume?.name || resumePick.file?.name || 'Resume';
      const res = await toolsApi.evaluateAts({
        resumeId: resumePick.resumeId || undefined,
        resumeImage: !resumePick.resumeId ? resumePick.file : undefined,
        jdImage: jdFile,
      });
      const jobId = res?.jobId || res?._id;
      if (jobId) {
        enqueueJob({
          jobId,
          type: 'ats-evaluation',
          label: 'ATS Score',
          resumeId: resumePick.resumeId || '',
          resumeName: labelName,
          route: '/evaluate',
        });
        setSelectedJobId(jobId);
        toast({
          title: 'Evaluation queued',
          description: `Running for ${labelName}. You can queue another anytime.`,
          tone: 'success',
        });
      }
    } catch (err) {
      if (err?.isAuthExpired) return;
      setFormError(err.message || 'Unable to start ATS evaluation.');
    } finally {
      setSubmitting(false);
    }
  };

  const elapsedMs = activeRun ? Math.max(0, nowMs - (activeRun.createdAt || nowMs)) : 0;

  return (
    <div className="flex flex-col flex-1">
      <WorkspaceHeaderBand
        eyebrow="ATS Evaluator"
        title="ATS Score Evaluator"
        description="See your exact match score, missing required skills, impact strength, and contact links before you apply."
      />

      <GridBand crosshairs borderBottom={false} className="flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07] min-h-[calc(100vh-14rem)]">
          <div className="lg:col-span-5 flex flex-col divide-y divide-white/[0.07] bg-[#0A0D0C]">
            <div className="p-4 sm:p-6">
              <ResumePicker
                label="Resume Source"
                value={resumePick}
                onChange={setResumePick}
                preselectId={preselectId}
                disabled={false}
              />
            </div>

            <div className="p-4 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between h-9">
                <span className="text-sm font-medium text-[#EDEDED]">Job Description Image</span>
                {jdFile && (
                  <GridButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setJdFile(null);
                      if (jdInputRef.current) jdInputRef.current.value = '';
                    }}
                    leftIcon={X}
                    leftIconEffect="close"
                    className="h-7 px-2.5 text-[11.5px]"
                  >
                    Clear
                  </GridButton>
                )}
              </div>

              <input
                ref={jdInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setJdFile(e.target.files?.[0] || null)}
              />

              {jdPreview ? (
                <div className="glass-well rounded-lg p-3 flex flex-col gap-2.5">
                  <div className="h-44 rounded-md bg-[#0A0D0C] overflow-hidden flex items-center justify-center">
                    <img src={jdPreview} alt="Job description preview" className="w-full h-full object-contain" />
                  </div>
                  <p className="text-xs text-[#EDEDED] truncate">{jdFile.name}</p>
                </div>
              ) : (
                <button
                  type="button"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDraggingJd(true);
                  }}
                  onDragLeave={() => setDraggingJd(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDraggingJd(false);
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) setJdFile(dropped);
                  }}
                  onClick={() => jdInputRef.current?.click()}
                  className={`min-h-[168px] rounded-lg border border-dashed p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors ${
                    draggingJd
                      ? 'border-[#3ECF8E]/50 bg-[#3ECF8E]/[0.06]'
                      : 'glass-well border-white/[0.12] hover:border-[#3ECF8E]/35'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-[#111614] border border-white/[0.08] flex items-center justify-center">
                    <Upload size={17} strokeWidth={1.65} className="text-[#3ECF8E]" />
                  </div>
                  <p className="text-sm font-medium text-[#EDEDED]">Drop job description image</p>
                  <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                    JPEG · PNG · WebP
                  </p>
                </button>
              )}
            </div>

            <div className="p-4 sm:p-6 flex flex-col gap-3 mt-auto bg-[#0D1210]/60">
              {formError && (
                <div className="rounded-lg bg-[#F43F5E]/15 border border-[#F43F5E]/30 px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#F43F5E]">
                  <AlertCircle size={14} strokeWidth={1.65} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <GridButton
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
                onClick={handleRun}
                leftIcon={ScanSearch}
                leftIconEffect="pulse"
              >
                {submitting ? 'Queueing...' : 'Run ATS Evaluation'}
              </GridButton>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#070A09]/40 flex flex-col min-w-0">
            {atsJobs.length > 1 && (
              <div className="border-b border-white/[0.07] px-4 sm:px-6 py-3 flex items-center gap-2 overflow-x-auto bg-[#0A0D0C]">
                {atsJobs.map((item) => {
                  const selected = activeRun?.jobId === item.jobId;
                  const done = item.status === 'COMPLETED';
                  const failed = item.status === 'FAILED';
                  return (
                    <button
                      key={item.jobId}
                      type="button"
                      onClick={() => setSelectedJobId(item.jobId)}
                      className={`px-3 py-1.5 rounded-md border font-mono text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#18201D] border-[#3ECF8E]/45 text-[#EDEDED]'
                          : 'bg-[#111614] border-white/[0.08] text-[#8E9994] hover:text-[#EDEDED]'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 size={11} strokeWidth={2.2} className="text-[#3ECF8E]" />
                      ) : failed ? (
                        <AlertCircle size={11} strokeWidth={2.2} className="text-[#F43F5E]" />
                      ) : (
                        <Loader2 size={11} strokeWidth={2} className="animate-spin text-[#3ECF8E]" />
                      )}
                      <span>{item.resumeName || 'Evaluation'}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="p-4 sm:p-6 flex-1 flex flex-col">
              {activeRun && activeRunIsLive && (
                <ResumeProcessingStage
                  variant="ats-evaluation"
                  nodeProgress={activeRun.nodeProgress}
                  defaultSteps={ATS_DEFAULT_NODES}
                  status={activeRun.status || 'WAITING'}
                  elapsedMs={elapsedMs}
                >
                  <AtsResultSkeleton />
                </ResumeProcessingStage>
              )}

              {activeRun && activeRunIsFailure && (
                <div className="glass-card rounded-xl border-[#F43F5E]/30 p-5 flex items-start gap-3">
                  <AlertCircle size={16} strokeWidth={1.65} className="text-[#F43F5E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-[#EDEDED]">Evaluation failed</p>
                    <p className="text-xs text-[#8E9994] mt-0.5">{activeRun.error || 'Please try again.'}</p>
                  </div>
                </div>
              )}

              {activeRun && activeRun.status === 'COMPLETED' && activeRun.result && (
                <AtsReportView result={activeRun.result} resumeId={activeRun.resumeId} />
              )}

              {!activeRun && (
                <div className="bg-dot-matrix flex-1 min-h-[340px] rounded-xl border border-white/[0.07] bg-[#070A09] p-8 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-[#111614] border border-white/[0.08] flex items-center justify-center text-[#3ECF8E]">
                    <ScanSearch size={19} strokeWidth={1.65} />
                  </div>
                  <div className="flex flex-col gap-1 max-w-sm">
                    <p className="font-sans text-sm font-medium text-[#EDEDED]">
                      Ready to score your resume
                    </p>
                    <p className="font-sans text-xs text-[#8E9994] leading-relaxed">
                      Pick a resume and upload a target job description image on the left to inspect your weighted ATS breakdown.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </GridBand>
    </div>
  );
}
