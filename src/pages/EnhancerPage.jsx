import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Sparkles,
  Upload,
  X,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { toolsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useJobStream } from '../hooks/useJobStream';
import { useToast } from '../components/ui/ToastProvider';
import { parseBoldSegments } from '../lib/formatters';
import ResumePicker from '../components/ui/ResumePicker';
import SegmentedControl from '../components/ui/SegmentedControl';
import ResumeProcessingStage from '../components/ui/ResumeProcessingStage';
import CopyButton from '../components/ui/CopyButton';
import { EnhancerResultSkeleton } from '../components/ui/Skeleton';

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
  const navigate = useNavigate();
  const [tab, setTab] = useState('diffs');

  const markedSkills = Array.isArray(result?.marked_skills_to_add)
    ? result.marked_skills_to_add
    : [];

  const [selectedSkills, setSelectedSkills] = useState(() =>
    markedSkills
      .filter((item) => item?.in_user_profile === true)
      .map((item) => item.name)
  );

  useEffect(() => {
    setSelectedSkills(
      markedSkills
        .filter((item) => item?.in_user_profile === true)
        .map((item) => item.name)
    );
  }, [result]);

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

  const toggleSkill = (name) => {
    setSelectedSkills((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleSendToLatex = () => {
    const payload = markedSkills
      .filter((item) => selectedSkills.includes(item.name))
      .map((item) => ({ name: item.name, category: item.category || 'Other' }));

    try {
      sessionStorage.setItem(
        'graphcv_pending_latex_skills',
        JSON.stringify({ resumeId: resumeId || null, skills: payload })
      );
    } catch {
      void 0;
    }

    const query = resumeId
      ? `?resumeId=${encodeURIComponent(resumeId)}&action=apply-skills`
      : '?action=apply-skills';
    navigate(`/latex${query}`, { state: { pendingSkills: payload, resumeId } });
  };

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
              <h3 className="text-base font-semibold text-[#EDEDED]">Marked Skills to Add</h3>
              <p className="text-xs text-[#8E9994] mt-0.5">
                Skills matched against your Profile are pre-selected for one-click LaTeX patching.
              </p>
            </div>
            <button
              type="button"
              disabled={selectedSkills.length === 0}
              onClick={handleSendToLatex}
              className="h-9 px-4 rounded-xl bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-40 transition-colors"
            >
              <span>Add Selected Skills in LaTeX Editor ({selectedSkills.length})</span>
              <ArrowRight size={13} strokeWidth={1.85} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {markedSkills.map((item) => {
              const checked = selectedSkills.includes(item.name);
              const isMandatory = String(item.priority || '').toLowerCase() === 'mandatory';
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => toggleSkill(item.name)}
                  className={`rounded-xl border p-3 flex items-start gap-3 text-left cursor-pointer transition-colors ${
                    checked
                      ? 'bg-[#3ECF8E]/[0.08] border-[#3ECF8E]/30'
                      : 'glass-well hover:border-[#3ECF8E]/25'
                  }`}
                >
                  <span
                    className={`mt-0.5 h-4 w-4 rounded flex items-center justify-center border shrink-0 ${
                      checked
                        ? 'bg-[#3ECF8E] border-[#3ECF8E] text-[#06130E]'
                        : 'border-white/[0.2] bg-transparent'
                    }`}
                  >
                    {checked && <Check size={11} strokeWidth={2.5} />}
                  </span>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-medium text-[#EDEDED]">{item.name}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded border font-mono text-[10px] ${
                          isMandatory
                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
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
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isJd && trueGaps.length > 0 && (
        <div className="rounded-2xl bg-amber-500/[0.08] border border-amber-500/25 p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-400">
            <AlertTriangle size={14} strokeWidth={1.65} />
            <span>True Skill Gaps — do not fabricate unverified experience</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {trueGaps.map((gap, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-[#070A09] border border-amber-500/25 font-mono text-[11px] text-amber-300"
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
    </div>
  );
}

export default function EnhancerPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'jd-tailored' ? 'jd-tailored' : 'normal';
  const preselectId = searchParams.get('resumeId') || '';

  const { user, updateCredits, refreshUser } = useAuth();
  const { toast } = useToast();

  const [mode, setMode] = useState(initialMode);
  const [resumePick, setResumePick] = useState({ resumeId: preselectId || null, resume: null, file: null, name: '' });
  const [jdFile, setJdFile] = useState(null);
  const [jdPreview, setJdPreview] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeJobId, setActiveJobId] = useState(null);
  const [formError, setFormError] = useState('');
  const jdInputRef = useRef(null);

  const stream = useJobStream(activeJobId, {
    onComplete: () => {
      refreshUser();
      toast({ title: 'Enhancement ready', tone: 'success' });
    },
    onFail: (data) => {
      refreshUser();
      toast({ title: 'Enhancement failed', description: data?.error || '', tone: 'error' });
    },
  });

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
    if (mode === 'jd-tailored' && !jdFile) {
      setFormError('Upload a job description image for JD-Tailored mode.');
      return;
    }
    if (user && !user.isPro && (user.credits ?? 0) <= 0) {
      setFormError('You have 0 credits remaining.');
      return;
    }

    setSubmitting(true);
    setActiveJobId(null);
    stream.reset();

    try {
      const res = await toolsApi.enhanceResume({
        mode,
        resumeId: resumePick.resumeId || undefined,
        resumeImage: !resumePick.resumeId ? resumePick.file : undefined,
        jdImage: mode === 'jd-tailored' ? jdFile : undefined,
        targetRole: targetRole.trim() || undefined,
      });
      if (res?.remainingCredits != null) updateCredits(res.remainingCredits);
      const jobId = res?.jobId || res?._id;
      if (jobId) setActiveJobId(jobId);
    } catch (err) {
      setFormError(err.message || 'Unable to start enhancement.');
    } finally {
      setSubmitting(false);
    }
  };

  const isRunning = submitting || stream.isRunning;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#EDEDED]">
            Dual-Mode Enhancer
          </h1>
          <p className="text-sm text-[#8E9994]">
            Quantified rewrites or JD-Tailored tailoring that marks missing skills straight for LaTeX editing.
          </p>
        </div>

        <SegmentedControl
          layoutId="enhancer-mode-switch"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'normal', label: 'Normal Quantified', disabled: isRunning },
            { value: 'jd-tailored', label: 'JD-Tailored + Skill Mark', disabled: isRunning },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className={mode === 'jd-tailored' ? 'lg:col-span-6' : 'lg:col-span-8'}>
          <ResumePicker
            label="Resume Source"
            value={resumePick}
            onChange={setResumePick}
            preselectId={preselectId}
            disabled={isRunning}
          />
        </div>

        <AnimatePresence mode="wait">
          {mode === 'jd-tailored' ? (
            <motion.div
              key="jd-panel"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="lg:col-span-6 glass-card rounded-2xl p-4 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between h-9">
                <span className="text-sm font-medium text-[#EDEDED]">Target JD Image</span>
                {jdFile && (
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={() => {
                      setJdFile(null);
                      if (jdInputRef.current) jdInputRef.current.value = '';
                    }}
                    className="h-7 px-2.5 rounded-lg bg-[#111614] border border-white/[0.1] text-xs text-[#8E9994] hover:text-rose-400 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X size={12} strokeWidth={1.65} />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <input
                ref={jdInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isRunning}
                className="hidden"
                onChange={(e) => setJdFile(e.target.files?.[0] || null)}
              />

              {jdPreview ? (
                <div className="glass-well rounded-xl p-3 flex flex-col gap-2">
                  <div className="h-36 rounded-lg bg-[#0A0D0C] overflow-hidden flex items-center justify-center">
                    <img src={jdPreview} alt="JD preview" className="w-full h-full object-contain" />
                  </div>
                  <p className="text-xs text-[#EDEDED] truncate">{jdFile.name}</p>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => jdInputRef.current?.click()}
                  className="flex-1 min-h-[152px] rounded-xl border border-dashed border-white/[0.12] glass-well hover:border-[#3ECF8E]/35 p-5 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors"
                >
                  <Upload size={17} strokeWidth={1.65} className="text-[#3ECF8E]" />
                  <p className="text-xs font-medium text-[#EDEDED]">Upload JD image</p>
                </button>
              )}

              <input
                type="text"
                value={targetRole}
                disabled={isRunning}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Optional target role (e.g. Backend Engineer)"
                className="glass-well h-10 rounded-xl px-3 text-xs text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/40 focus:outline-none"
              />
            </motion.div>
          ) : (
            <motion.div
              key="role-panel"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="lg:col-span-4 glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2">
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
                  disabled={isRunning}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Full-Stack Intern"
                  className="glass-well h-10 rounded-xl px-3 text-xs text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/40 focus:outline-none"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {formError && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-4 py-3 flex items-center gap-2 text-xs text-rose-400">
          <AlertCircle size={14} strokeWidth={1.65} className="shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={isRunning}
          onClick={handleRun}
          className="h-11 px-6 rounded-xl bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
        >
          <Sparkles size={15} strokeWidth={1.8} />
          <span>Run Enhancer</span>
          <span className="font-mono text-[11px] text-[#06130E]/70 tabular-nums">1 Credit</span>
        </button>
      </div>

      {activeJobId && stream.status !== 'COMPLETED' && stream.status !== 'FAILED' && (
        <ResumeProcessingStage
          variant="ats-enhancement"
          mode={mode}
          nodeProgress={stream.nodeProgress}
          defaultSteps={ENHANCE_DEFAULT_NODES}
          status={stream.status || 'WAITING'}
          elapsedMs={stream.elapsedMs}
        >
          <EnhancerResultSkeleton />
        </ResumeProcessingStage>
      )}

      {stream.status === 'FAILED' && (
        <div className="glass-card rounded-2xl border-rose-500/30 p-5 flex items-start gap-3">
          <AlertCircle size={16} strokeWidth={1.65} className="text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[#EDEDED]">Enhancement failed</p>
            <p className="text-xs text-[#8E9994] mt-0.5">{stream.error || 'Please try again.'}</p>
          </div>
        </div>
      )}

      {stream.status === 'COMPLETED' && stream.result && (
        <EnhancerReportView
          result={stream.result}
          mode={mode}
          resumeId={resumePick.resumeId}
        />
      )}
    </div>
  );
}
