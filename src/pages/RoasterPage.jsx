import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, AlertCircle, Eye, EyeOff, Quote, Wrench } from 'lucide-react';
import { toolsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useJobStream } from '../hooks/useJobStream';
import { useToast } from '../components/ui/ToastProvider';
import ResumePicker from '../components/ui/ResumePicker';
import ResumeProcessingStage from '../components/ui/ResumeProcessingStage';
import { RoastResultSkeleton } from '../components/ui/Skeleton';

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

export function RoastReportView({ result }) {
  if (!result) return null;

  const headline = result.headline_burn || result.headline || 'Critique complete.';
  const monologue = result.roast || result.summary || '';
  const burns = Array.isArray(result.section_burns) ? result.section_burns : [];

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
    </div>
  );
}

export default function RoasterPage() {
  const [searchParams] = useSearchParams();
  const { updateCredits, refreshUser } = useAuth();
  const { toast } = useToast();

  const [resumeSelection, setResumeSelection] = useState({
    resumeId: searchParams.get('resumeId') || null,
    resume: null,
    file: null,
    name: '',
  });
  const [jobId, setJobId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const stream = useJobStream(jobId, {
    onComplete: async () => {
      await refreshUser();
      toast({ title: 'Resume roast complete', tone: 'success' });
    },
    onFail: (data) => {
      toast({ title: 'Roast failed', description: data?.error || '', tone: 'error' });
    },
  });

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
    stream.reset();
    setJobId(null);

    try {
      const data = await toolsApi.roastResume({
        resumeId: hasProfile ? resumeSelection.resumeId : undefined,
        resume: hasFile ? resumeSelection.file : undefined,
      });
      if (data?.creditsRemaining != null) updateCredits(data.creditsRemaining);
      if (data?.remainingCredits != null) updateCredits(data.remainingCredits);
      if (data?.jobId) {
        setJobId(data.jobId);
      } else {
        toast({ title: 'Roast queued without job reference', tone: 'error' });
      }
    } catch (err) {
      setFormError(err.message || 'Could not start roast');
      toast({ title: 'Could not start roast', description: err.message, tone: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    !submitting &&
    !stream.isRunning &&
    (Boolean(resumeSelection.resumeId) || Boolean(resumeSelection.file));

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
          disabled={submitting || stream.isRunning}
        />

        {formError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 flex items-center gap-2 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.65} />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
          <span className="font-mono text-[11px] text-[#5C6963] tabular-nums">
            Cost: 1 Credit
          </span>
          <button
            type="submit"
            disabled={!canSubmit}
            className="h-10 px-5 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#34B27B] disabled:opacity-45 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5" strokeWidth={1.65} />
            {submitting || stream.isRunning ? 'Roasting...' : 'Roast My Resume'}
          </button>
        </div>
      </form>

      {stream.isRunning && (
        <ResumeProcessingStage
          variant="roast"
          status={stream.status || 'WAITING'}
          nodeProgress={stream.nodeProgress}
          defaultSteps={ROAST_DEFAULT_NODES}
          elapsedMs={stream.elapsedMs}
        >
          <RoastResultSkeleton />
        </ResumeProcessingStage>
      )}

      {!stream.isRunning && stream.status === 'FAILED' && (
        <div className="glass-card rounded-2xl p-5 border-rose-500/30 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" strokeWidth={1.65} />
          <div>
            <h3 className="text-sm font-medium text-[#EDEDED]">Roast failed</h3>
            <p className="text-xs text-[#8E9994] mt-1">{stream.error || 'Please try again with a clearer resume image.'}</p>
          </div>
        </div>
      )}

      {!stream.isRunning && stream.result && (
        <RoastReportView result={stream.result} />
      )}
    </div>
  );
}
