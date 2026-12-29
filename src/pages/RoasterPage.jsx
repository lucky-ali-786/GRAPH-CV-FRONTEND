import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, AlertCircle, Eye, EyeOff, Quote, Wrench, CheckCircle2, Loader2, FileCode2, ArrowRight } from 'lucide-react';
import { toolsApi } from '../services/api';
import { useJobQueue } from '../context/JobQueueContext';
import { useToast } from '../components/ui/ToastProvider';
import AnimatedIcon from '../components/ui/AnimatedIcon';
import ResumePicker from '../components/ui/ResumePicker';
import ResumeProcessingStage from '../components/ui/ResumeProcessingStage';
import { RoastResultSkeleton } from '../components/ui/Skeleton';
import {
  getJobCompositeKey,
  isTerminalFailure,
  isTerminalStatus,
  isTerminalSuccess,
} from '../lib/jobStatus';
import { formatJobErrorMessage } from '../lib/formatters';

const ROAST_DEFAULT_NODES = [
  'Reading Resume',
  'Spotting Buzzwords',
  'Drafting Critique',
  'Pairing Quick Fixes',
];

function BurnCard({ item }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#18201D] border border-white/[0.08] text-[#EDEDED]">
          {item.section || 'Section'}
        </span>
        {item.quick_fix && (
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#8E9994] hover:text-[#3ECF8E] transition-colors cursor-pointer"
          >
            {revealed ? (
              <>
                <EyeOff className="w-3.5 h-3.5" strokeWidth={1.65} />
                Hide Fix
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" strokeWidth={1.65} />
                Reveal Fix
              </>
            )}
          </button>
        )}
      </div>

      {item.quote && (
        <div className="glass-well rounded-xl px-3.5 py-2.5 flex items-start gap-2.5">
          <Quote className="w-3.5 h-3.5 text-[#5C6963] shrink-0 mt-0.5" strokeWidth={1.65} />
          <p className="font-mono text-xs text-[#8E9994] leading-relaxed">
            {item.quote}
          </p>
        </div>
      )}

      <p className="text-sm text-[#EDEDED] leading-relaxed">
        {item.burn}
      </p>

      <AnimatePresence initial={false}>
        {revealed && item.quick_fix && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-1 rounded-xl border border-[#3ECF8E]/30 bg-[#3ECF8E]/10 px-3.5 py-2.5 flex items-start gap-2">
              <Wrench className="w-3.5 h-3.5 text-[#3ECF8E] shrink-0 mt-0.5" strokeWidth={1.65} />
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#3ECF8E]">
                  Quick Fix
                </span>
                <p className="text-xs text-[#EDEDED]/90 leading-relaxed">
                  {item.quick_fix}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function RoastReportView({ result, resumeId }) {
  if (!result) return null;

  const headline = result.headline_burn || result.headline || 'Critique complete.';
  const monologue = result.roast || result.summary || '';
  const burns = Array.isArray(result.section_burns) ? result.section_burns : [];
  const latexHref = resumeId ? `/latex?resumeId=${encodeURIComponent(resumeId)}` : '/latex';
  const handoffState = resumeId ? { resumeId } : undefined;

  return (
    <div className="flex flex-col gap-5">
      <div className="glass-card rounded-2xl p-6 border-rose-500/25 bg-rose-500/[0.04]">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-400">
            <Flame className="w-3 h-3" strokeWidth={1.65} />
            Headline Verdict
          </span>
          {burns.length > 0 && (
            <span className="font-mono text-[10.5px] text-[#8E9994] tabular-nums">
              {burns.length} {burns.length === 1 ? 'burn' : 'burns'} flagged
            </span>
          )}
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#EDEDED] leading-snug">
          {headline}
        </h2>
      </div>

      {monologue && (
        <div className="glass-card rounded-2xl p-6">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963] block mb-2.5">
            Full Critique
          </span>
          <p className="text-sm sm:text-[15px] text-[#8E9994] leading-relaxed whitespace-pre-line">
            {monologue}
          </p>
        </div>
      )}

      {burns.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {burns.map((item, idx) => (
            <BurnCard key={`${item.section || 'burn'}-${idx}`} item={item} />
          ))}
        </div>
      )}

      <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#8E9994]">
          Want to rewrite the flagged lines directly inside your resume?
        </p>
        <Link
          to={latexHref}
          state={handoffState}
          className="group h-11 px-5 rounded-full bg-[#111614] border border-[#3ECF8E]/40 text-[#EDEDED] hover:bg-[#18201D] hover:border-[#3ECF8E] text-xs font-medium inline-flex items-center gap-2 transition-colors"
        >
          <AnimatedIcon
            icon={FileCode2}
            effect="file"
            size={15}
            strokeWidth={1.75}
            className="text-[#3ECF8E]"
          />
          <span>Fix these in LaTeX Studio</span>
          <AnimatedIcon
            icon={ArrowRight}
            effect="nudge-right"
            size={14}
            strokeWidth={1.85}
            className="text-[#3ECF8E]"
          />
        </Link>
      </div>
    </div>
  );
}

export default function RoasterPage() {
  const [searchParams] = useSearchParams();
  const urlJobId = searchParams.get('jobId') || '';
  const { jobs, completedJobResults, enqueueJob, checkJobNow } = useJobQueue();
  const { toast } = useToast();

  const [resumeSelection, setResumeSelection] = useState({
    resumeId: searchParams.get('resumeId') || null,
    resume: null,
    file: null,
    name: '',
  });
  const [selectedJobId, setSelectedJobId] = useState(urlJobId || null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  const roastJobs = jobs.filter((item) => item.type === 'roast');
  const compositeKey = getJobCompositeKey('roast', resumeSelection.resumeId);
  const fallbackCompleted = compositeKey ? completedJobResults[compositeKey] : null;
  const activeRun =
    roastJobs.find((item) => item.jobId === selectedJobId) ||
    (selectedJobId ? completedJobResults[selectedJobId] : null) ||
    roastJobs[0] ||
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
    const paramId = searchParams.get('resumeId');
    if (paramId) {
      setResumeSelection((prev) => ({ ...prev, resumeId: paramId, file: null }));
    }
  }, [searchParams]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const hasProfile = Boolean(resumeSelection.resumeId);
    const hasFile = Boolean(resumeSelection.file);

    if (!hasProfile && !hasFile) {
      setFormError('Select a saved resume or upload a resume image.');
      return;
    }

    setSubmitting(true);

    try {
      const labelName = resumeSelection.name || resumeSelection.resume?.name || resumeSelection.file?.name || 'Resume';
      const data = await toolsApi.roastResume({
        resumeId: hasProfile ? resumeSelection.resumeId : undefined,
        resume: hasFile ? resumeSelection.file : undefined,
      });
      const jobId = data?.jobId || data?._id;
      if (jobId) {
        enqueueJob({
          jobId,
          type: 'roast',
          label: 'Roast',
          resumeId: resumeSelection.resumeId || '',
          resumeName: labelName,
          route: '/roast',
        });
        setSelectedJobId(jobId);
        toast({
          title: 'Roast queued',
          description: `Running for ${labelName}. You can queue another anytime.`,
          tone: 'success',
        });
      } else {
        toast({ title: 'Roast queued without job reference', tone: 'error' });
      }
    } catch (err) {
      if (err?.isAuthExpired) return;
      setFormError(err.message || 'Could not start roast');
      toast({ title: 'Could not start roast', description: err.message, tone: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    !submitting &&
    (Boolean(resumeSelection.resumeId) || Boolean(resumeSelection.file));

  const elapsedMs = activeRun ? Math.max(0, nowMs - (activeRun.createdAt || nowMs)) : 0;

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#5C6963]">
          Editorial Critique
        </span>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#EDEDED]">
          Resume Roaster
        </h1>
        <p className="text-sm text-[#8E9994] max-w-2xl">
          Direct, line-by-line honesty on weak verbs, vague impact, and buzzword padding — paired with practical fixes.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 flex flex-col gap-5">
        <ResumePicker
          label="Resume Source"
          value={resumeSelection}
          preselectId={searchParams.get('resumeId') || ''}
          onChange={setResumeSelection}
          disabled={false}
        />

        {formError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 flex items-center gap-2 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.65} />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.06]">
          <button
            type="submit"
            disabled={!canSubmit}
            className="h-10 px-5 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#34B27B] disabled:opacity-45 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.9} />
            ) : (
              <Flame className="w-3.5 h-3.5" strokeWidth={1.65} />
            )}
            {submitting ? 'Queueing...' : 'Roast My Resume'}
          </button>
        </div>
      </form>

      {roastJobs.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {roastJobs.map((item) => {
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
                className={`px-3 py-1.5 rounded-lg border font-mono text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  selected
                    ? 'bg-[#18201D] border-[#3ECF8E]/45 text-[#EDEDED]'
                    : 'bg-[#111614] border-white/[0.08] text-[#8E9994] hover:text-[#EDEDED]'
                }`}
              >
                {done ? (
                  <CheckCircle2 size={11} strokeWidth={2.2} className="text-[#3ECF8E]" />
                ) : failed ? (
                  <AlertCircle size={11} strokeWidth={2.2} className="text-rose-400" />
                ) : (
                  <Loader2 size={11} strokeWidth={2} className="animate-spin text-[#3ECF8E]" />
                )}
                <span>{item.resumeName || 'Roast'}</span>
              </button>
            );
          })}
        </div>
      )}

      {activeRun && activeRunIsLive && (
        <ResumeProcessingStage
          variant="roast"
          status={activeRun.status || 'WAITING'}
          nodeProgress={activeRun.nodeProgress}
          defaultSteps={ROAST_DEFAULT_NODES}
          elapsedMs={elapsedMs}
        >
          <RoastResultSkeleton />
        </ResumeProcessingStage>
      )}

      {activeRun && activeRunIsFailure && (
        <div className="glass-card rounded-2xl p-5 border-rose-500/30 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" strokeWidth={1.65} />
          <div>
            <h3 className="text-sm font-medium text-[#EDEDED]">Roast failed</h3>
            <p className="text-xs text-[#8E9994] mt-1">
              {formatJobErrorMessage(activeRun.error, 'roast')}
            </p>
          </div>
        </div>
      )}

      {activeRun && activeRunIsSuccess && activeRun.result && (
        <RoastReportView result={activeRun.result} resumeId={activeRun.resumeId} />
      )}
    </div>
  );
}
