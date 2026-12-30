import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Sparkles,
  Upload,
  X,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  FileCode2,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { toolsApi } from '../services/api';
import { useJobQueue } from '../context/JobQueueContext';
import { useToast } from '../components/ui/ToastProvider';
import {
  parseBoldSegments,
  formatJobErrorMessage,
  sanitizeStageMessage,
} from '../lib/formatters';
import ResumePicker from '../components/ui/ResumePicker';
import SegmentedControl from '../components/ui/SegmentedControl';
import ResumeProcessingStage from '../components/ui/ResumeProcessingStage';
import CopyButton from '../components/ui/CopyButton';
import { EnhancerResultSkeleton } from '../components/ui/Skeleton';
import { GridBand, WorkspaceHeaderBand } from '../components/ui/GridLayout';
import GridButton from '../components/ui/GridButton';
import {
  getJobCompositeKey,
  isTerminalFailure,
  isTerminalStatus,
  isTerminalSuccess,
} from '../lib/jobStatus';

const ENHANCE_DEFAULT_NODES = [
  'Rewriting Experience',
  'Quantifying Projects',
  'Polishing Achievements',
  'Marking Target Skills',
];

function FormattedText({ text }) {
  const segments = parseBoldSegments(text);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.bold ? (
          <strong key={idx} className="font-semibold text-[#EDEDED]">
            {seg.text}
          </strong>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
}

export function EnhancerReportView({ result, mode = 'normal', resumeId }) {
  const [tab, setTab] = useState('diffs');

  const markedSkills = Array.isArray(result?.marked_skills_to_add)
    ? result.marked_skills_to_add
    : [];

  if (!result) return null;

  const isJd = mode === 'jd-tailored' || markedSkills.length > 0 || result.projected_ats_score_after_edits != null;
  const beforeScore = result.current_regex_ats_score;
  const afterScore = result.projected_ats_score_after_edits;
  const delta =
    beforeScore != null && afterScore != null ? Number(afterScore) - Number(beforeScore) : null;

  const trueGaps = Array.isArray(result.true_skill_gaps) ? result.true_skill_gaps : [];
  const diffs = Array.isArray(result.bullet_diffs) ? result.bullet_diffs : [];
  const expList = Array.isArray(result.experience_upgrades) ? result.experience_upgrades : [];
  const projList = Array.isArray(result.project_upgrades) ? result.project_upgrades : [];
  const achList = Array.isArray(result.achievement_upgrades) ? result.achievement_upgrades : [];

  const latexHref = resumeId ? `/latex?resumeId=${encodeURIComponent(resumeId)}` : '/latex';
  const handoffState = resumeId ? { resumeId } : undefined;

  return (
    <div className="flex flex-col gap-5">
      {isJd && (beforeScore != null || afterScore != null) && (
        <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
              Projected ATS Lift
            </span>
            <p className="text-sm font-medium text-[#EDEDED]">
              {result.jd_role_title || 'Target Role'}
            </p>
          </div>
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span className="text-xl text-[#8E9994]">{beforeScore ?? '—'}</span>
            <ArrowRight size={15} strokeWidth={1.65} className="text-[#5C6963]" />
            <span className="text-2xl font-semibold text-[#EDEDED]">{afterScore ?? '—'}</span>
            {delta != null && delta > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 text-xs font-medium text-[#3ECF8E]">
                +{delta} pts
              </span>
            )}
          </div>
        </div>
      )}

      {isJd && markedSkills.length > 0 && (
        <div className="glass-card rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#EDEDED]">Suggested Skills to Add</h3>
              <p className="text-xs text-[#8E9994] mt-0.5">
                Copy any relevant skill below and add it manually inside LaTeX Studio.
              </p>
            </div>
            <GridButton
              as={Link}
              to={latexHref}
              state={handoffState}
              variant="primary"
              size="md"
              leftIcon={FileCode2}
              leftIconEffect="file"
              rightIcon={ArrowRight}
              rightIconEffect="nudge-right"
              className="text-xs"
            >
              Fix these in LaTeX Studio
            </GridButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {markedSkills.map((item) => {
              const isMandatory = String(item.priority || '').toLowerCase() === 'mandatory';
              return (
                <div
                  key={item.name}
                  className="rounded-xl border border-white/[0.08] glass-well p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-medium text-[#EDEDED]">{item.name}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded border font-mono text-[10px] ${
                          isMandatory
                            ? 'bg-[#F43F5E]/15 border-[#F43F5E]/30 text-[#F43F5E]'
                            : 'bg-[#070A09] border-white/[0.08] text-[#8E9994]'
                        }`}
                      >
                        {item.priority || 'preferred'}
                      </span>
                      {item.in_user_profile && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10px] text-[#3ECF8E]">
                          <CheckCircle2 size={9} strokeWidth={2.2} />
                          In Profile
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[10.5px] text-[#5C6963]">{item.category || 'Other'}</span>
                    {item.reason && (
                      <p className="text-xs text-[#8E9994] leading-relaxed">{item.reason}</p>
                    )}
                  </div>
                  <CopyButton size="xs" text={item.name} label="Copy" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isJd && trueGaps.length > 0 && (
        <div className="rounded-2xl bg-[#F59E0B]/[0.08] border border-[#F59E0B]/25 p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F59E0B]">
            <AlertTriangle size={14} strokeWidth={1.65} />
            <span>True Skill Gaps — do not fabricate unverified experience</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {trueGaps.map((gap, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-[#070A09] border border-[#F59E0B]/25 font-mono text-[11px] text-[#F59E0B]"
              >
                {typeof gap === 'string' ? gap : gap.name || JSON.stringify(gap)}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          size="sm"
          layoutId="enhancer-result-tab"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'diffs', label: `Before / After Diffs (${diffs.length})` },
            { value: 'experience', label: `Experience (${expList.length})` },
            { value: 'projects', label: `Projects (${projList.length})` },
            { value: 'achievements', label: `Achievements (${achList.length})` },
          ]}
        />
      </div>

      {tab === 'diffs' && (
        <div className="flex flex-col gap-3">
          {diffs.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-xs text-[#5C6963]">
              No bullet diffs returned for this run. Check the section tabs above.
            </div>
          ) : (
            diffs.map((diff, idx) => {
              const plain = String(diff.rewritten || '').replace(/\*\*/g, '');
              const latexItem = diff.latex_item || `\\resumeItem{${plain}}`;
              const keywords = Array.isArray(diff.matched_jd_keywords) ? diff.matched_jd_keywords : [];
              return (
                <div key={idx} className="glass-card rounded-2xl p-5 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md glass-well font-mono text-[10.5px] uppercase tracking-wider text-[#8E9994]">
                      {diff.section || `Bullet ${String(idx + 1).padStart(2, '0')}`}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <CopyButton size="xs" text={plain} label="Copy Text" />
                      <CopyButton size="xs" text={latexItem} label="Copy \resumeItem" />
                    </div>
                  </div>
                  {diff.original && (
                    <p className="text-xs text-[#5C6963] line-through leading-relaxed">{diff.original}</p>
                  )}
                  <p className="text-[13.5px] text-[#EDEDED] leading-relaxed rounded-xl bg-[#3ECF8E]/[0.07] border border-[#3ECF8E]/28 px-3.5 py-2.5">
                    <FormattedText text={diff.rewritten} />
                  </p>
                  {keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {keywords.map((kw) => (
                        <span
                          key={kw}
                          className="px-1.5 py-0.5 rounded bg-[#070A09] border border-white/[0.08] font-mono text-[10.5px] text-[#8E9994]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                  {diff.reason && <p className="text-xs text-[#8E9994] leading-relaxed">{diff.reason}</p>}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab !== 'diffs' && (
        <div className="flex flex-col gap-2.5">
          {(tab === 'experience' ? expList : tab === 'projects' ? projList : achList).length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-xs text-[#5C6963]">
              No upgrades returned for this section.
            </div>
          ) : (
            (tab === 'experience' ? expList : tab === 'projects' ? projList : achList).map((item, idx) => {
              const raw = typeof item === 'string' ? item : item.rewritten || item.text || JSON.stringify(item);
              const plain = String(raw).replace(/\*\*/g, '');
              return (
                <div key={idx} className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <p className="text-sm text-[#EDEDED] leading-relaxed flex-1">
                    <FormattedText text={raw} />
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <CopyButton size="xs" text={plain} label="Copy Text" />
                    <CopyButton size="xs" text={`\\resumeItem{${plain}}`} label="Copy \resumeItem" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {result.general_ats_advice && (
        <div className="glass-card rounded-2xl p-5 flex flex-col gap-1.5">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
            General ATS Advice
          </span>
          <p className="text-sm text-[#8E9994] leading-relaxed">{result.general_ats_advice}</p>
        </div>
      )}

      <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#8E9994]">
          Ready to apply your upgraded bullets directly into your resume?
        </p>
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
          className="text-xs"
        >
          Fix these in LaTeX Studio
        </GridButton>
      </div>
    </div>
  );
}

export default function EnhancerPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'jd-tailored' ? 'jd-tailored' : 'normal';
  const preselectId = searchParams.get('resumeId') || '';
  const urlJobId = searchParams.get('jobId') || '';

  const { jobs, completedJobResults, enqueueJob, checkJobNow } = useJobQueue();
  const { toast } = useToast();

  const [mode, setMode] = useState(initialMode);
  const [resumePick, setResumePick] = useState({ resumeId: preselectId || null, resume: null, file: null, name: '' });
  const [jdFile, setJdFile] = useState(null);
  const [jdPreview, setJdPreview] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(urlJobId || null);
  const [formError, setFormError] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());
  const jdInputRef = useRef(null);

  const enhancerJobs = jobs.filter((item) => item.type === 'ats-enhancement');
  const compositeKey = getJobCompositeKey('ats-enhancement', resumePick.resumeId);
  const fallbackCompleted = compositeKey ? completedJobResults[compositeKey] : null;
  const activeRun =
    enhancerJobs.find((item) => item.jobId === selectedJobId) ||
    (selectedJobId ? completedJobResults[selectedJobId] : null) ||
    enhancerJobs[0] ||
    fallbackCompleted ||
    null;
  const activeRunIsLive = Boolean(activeRun && !isTerminalStatus(activeRun.status));
  const activeRunIsSuccess = Boolean(activeRun && isTerminalSuccess(activeRun.status));
  const activeRunIsFailure = Boolean(activeRun && isTerminalFailure(activeRun.status));

  useEffect(() => {
    if (urlJobId) {
      setSelectedJobId(urlJobId);
      const cached = completedJobResults[urlJobId];
      if (!cached || (isTerminalSuccess(cached.status) && !cached.result)) {
        checkJobNow(urlJobId);
      }
    }
  }, [urlJobId, completedJobResults, checkJobNow]);

  useEffect(() => {
    if (activeRun && activeRunIsSuccess && !activeRun.result) {
      checkJobNow(activeRun.jobId, { notifyIfActive: false });
    }
  }, [activeRun, activeRunIsSuccess, checkJobNow]);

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

  const submitEnhancement = async (payload) => {
    setFormError('');
    if (!payload.resumePick?.resumeId && !payload.resumePick?.file) {
      setFormError('Select a resume from Profile or upload a resume image.');
      return;
    }
    if (payload.mode === 'jd-tailored' && !payload.jdFile) {
      setFormError('Upload a job description image for JD-Tailored mode.');
      return;
    }

    setSubmitting(true);

    try {
      const labelName =
        payload.resumePick.name ||
        payload.resumePick.resume?.name ||
        payload.resumePick.file?.name ||
        'Resume';
      const res = await toolsApi.enhanceResume({
        mode: payload.mode,
        resumeId: payload.resumePick.resumeId || undefined,
        resumeImage: !payload.resumePick.resumeId ? payload.resumePick.file : undefined,
        jdImage: payload.mode === 'jd-tailored' ? payload.jdFile : undefined,
        targetRole: payload.targetRole?.trim() || undefined,
      });
      const jobId = res?.jobId || res?._id;
      if (jobId) {
        enqueueJob({
          jobId,
          type: 'ats-enhancement',
          label: payload.mode === 'jd-tailored' ? 'JD Enhancer' : 'Enhancer',
          mode: payload.mode,
          resumeId: payload.resumePick.resumeId || '',
          resumeName: labelName,
          route: '/enhance',
          retryPayload: {
            mode: payload.mode,
            resumePick: payload.resumePick,
            jdFile: payload.jdFile,
            targetRole: payload.targetRole,
          },
        });
        setSelectedJobId(jobId);
        toast({
          title: 'Enhancement queued',
          description: `Queued for ${labelName}. You can queue another anytime.`,
          tone: 'success',
        });
      }
    } catch (err) {
      if (err?.isAuthExpired) return;
      setFormError(formatJobErrorMessage(err.message, 'ats-enhancement'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRun = () =>
    submitEnhancement({ mode, resumePick, jdFile, targetRole });

  const handleRetryRun = (job) => {
    const savedPayload = job?.retryPayload || { mode, resumePick, jdFile, targetRole };
    submitEnhancement(savedPayload);
  };

  const elapsedMs = activeRun ? Math.max(0, nowMs - (activeRun.createdAt || nowMs)) : 0;

  const activeStageStatus = String(activeRun?.status || 'QUEUED').toUpperCase();
  const stageTitle = activeRun?.isRetrying
    ? 'Finalizing Enhancement'
    : activeStageStatus === 'QUEUED' || activeStageStatus === 'WAITING'
    ? 'Queued for enhancement...'
    : 'Enhancing Resume';
  const stageSubtitle = activeRun?.isRetrying
    ? 'Still working on your resume — finalizing details...'
    : activeRun?.stageMessage
    ? sanitizeStageMessage(activeRun.stageMessage, 'Tailoring bullet points...')
    : activeStageStatus === 'QUEUED' || activeStageStatus === 'WAITING'
    ? 'Your resume is in line and will start momentarily.'
    : 'Analyzing experience & projects...';

  return (
    <div className="flex flex-col flex-1">
      <WorkspaceHeaderBand
        eyebrow="Bullet Enhancer"
        title="Dual-Mode Enhancer"
        description="Quantified rewrites or JD-Tailored suggestions you can copy directly into LaTeX Studio."
        right={
          <SegmentedControl
            layoutId="enhancer-mode-switch"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'normal', label: 'Normal Quantified' },
              { value: 'jd-tailored', label: 'JD-Tailored' },
            ]}
          />
        }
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

            <div className="p-4 sm:p-6">
              <AnimatePresence mode="wait">
                {mode === 'jd-tailored' ? (
                  <motion.div
                    key="jd-panel"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between h-8">
                      <span className="text-sm font-medium text-[#EDEDED]">Target JD Image</span>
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
                      <div className="glass-well rounded-lg p-3 flex flex-col gap-2">
                        <div className="h-36 rounded-md bg-[#0A0D0C] overflow-hidden flex items-center justify-center">
                          <img src={jdPreview} alt="JD preview" className="w-full h-full object-contain" />
                        </div>
                        <p className="text-xs text-[#EDEDED] truncate">{jdFile.name}</p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => jdInputRef.current?.click()}
                        className="min-h-[144px] rounded-lg border border-dashed border-white/[0.12] glass-well hover:border-[#3ECF8E]/35 p-5 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors"
                      >
                        <Upload size={17} strokeWidth={1.65} className="text-[#3ECF8E]" />
                        <p className="text-xs font-medium text-[#EDEDED]">Upload JD image</p>
                      </button>
                    )}

                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="Optional target role (e.g. Backend Engineer)"
                      className="glass-well h-10 rounded-lg px-3 text-xs text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/40 focus:outline-none"
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="role-panel"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-4"
                  >
                    <div className="flex flex-col gap-1.5">
                      <h2 className="text-sm font-medium text-[#EDEDED]">Normal Quantified Mode</h2>
                      <p className="text-xs text-[#8E9994] leading-relaxed">
                        Rewrites Experience, Projects, and Achievements with clear structure and measurable impact. No JD required.
                      </p>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                        Target Role (Optional)
                      </label>
                      <input
                        type="text"
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        placeholder="e.g. Full-Stack Intern"
                        className="glass-well h-10 rounded-lg px-3 text-xs text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/40 focus:outline-none"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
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
                leftIcon={Sparkles}
                leftIconEffect="spark"
              >
                {submitting ? 'Queueing...' : 'Enhance Resume'}
              </GridButton>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#070A09]/40 flex flex-col min-w-0">
            {enhancerJobs.length > 1 && (
              <div className="border-b border-white/[0.07] px-4 sm:px-6 py-3 flex items-center gap-2 overflow-x-auto bg-[#0A0D0C]">
                {enhancerJobs.map((item) => {
                  const selected = activeRun?.jobId === item.jobId;
                  const done = isTerminalSuccess(item.status);
                  const failed = isTerminalFailure(item.status);
                  return (
                    <button
                      key={item.jobId}
                      type="button"
                      onClick={() => {
                        setSelectedJobId(item.jobId);
                        if (!isTerminalStatus(item.status) || (done && !item.result)) {
                          checkJobNow(item.jobId);
                        }
                      }}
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
                      <span>{item.resumeName || 'Enhancement'}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="p-4 sm:p-6 flex-1 flex flex-col">
              {activeRun && activeRunIsLive && (
                <ResumeProcessingStage
                  variant="ats-enhancement"
                  mode={activeRun.mode || mode}
                  title={stageTitle}
                  subtitle={stageSubtitle}
                  nodeProgress={activeRun.nodeProgress}
                  defaultSteps={ENHANCE_DEFAULT_NODES}
                  status={activeRun.status || 'QUEUED'}
                  elapsedMs={elapsedMs}
                >
                  <EnhancerResultSkeleton />
                </ResumeProcessingStage>
              )}

              {activeRun && activeRunIsFailure && (
                <div className="rounded-xl bg-[#111614] border border-white/[0.08] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#F43F5E]/12 border border-[#F43F5E]/25 flex items-center justify-center shrink-0">
                      <AlertCircle size={17} strokeWidth={1.75} className="text-[#F43F5E]" />
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <p className="text-sm font-semibold text-[#EDEDED]">Enhancement could not complete</p>
                      <p className="text-xs text-[#8E9994] leading-relaxed">
                        {formatJobErrorMessage(activeRun.error, 'ats-enhancement')}
                      </p>
                    </div>
                  </div>
                  <GridButton
                    variant="primary"
                    size="md"
                    loading={submitting}
                    onClick={() => handleRetryRun(activeRun)}
                    leftIcon={RefreshCw}
                    leftIconEffect="spin"
                    className="shrink-0 text-xs"
                  >
                    Retry Enhancement
                  </GridButton>
                </div>
              )}

              {activeRun && activeRunIsSuccess && activeRun.result && (
                <EnhancerReportView
                  result={activeRun.result}
                  mode={activeRun.mode || mode}
                  resumeId={activeRun.resumeId}
                />
              )}

              {!activeRun && (
                <div className="bg-dot-matrix flex-1 min-h-[340px] rounded-xl border border-white/[0.07] bg-[#070A09] p-8 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-[#111614] border border-white/[0.08] flex items-center justify-center text-[#3ECF8E]">
                    <Sparkles size={19} strokeWidth={1.65} />
                  </div>
                  <div className="flex flex-col gap-1 max-w-sm">
                    <p className="font-sans text-sm font-medium text-[#EDEDED]">
                      Ready to sharpen your bullets
                    </p>
                    <p className="font-sans text-xs text-[#8E9994] leading-relaxed">
                      Choose a mode and select a resume on the left to generate quantified rewrites and copyable LaTeX items.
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
