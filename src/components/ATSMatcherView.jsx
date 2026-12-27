import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { History, Upload, FileText, AlertCircle, RefreshCw } from 'lucide-react';
import { triggerEvaluation } from '../services/graphcvApi';
import { useJobStream } from '../hooks/useJobStream';
import { useAuth } from '../context/AuthContext';
import ResumeSourcePicker from './shared/ResumeSourcePicker';
import LiveAgentPipeline from './shared/LiveAgentPipeline';
import JobErrorRefundNotice from './shared/JobErrorRefundNotice';
import EvaluationReportView from './shared/EvaluationReportView';
import PixelGenerateButton from './ui/PixelGenerateButton';
import GlassButton from './ui/GlassButton';
import HoldToDeleteButton from './ui/HoldToDeleteButton';

const EVAL_STEPS = [
  'Blueprint Extractor',
  'Deterministic Metrics',
  'Layout Risk Auditor',
  'Evidence & Depth Critic',
  'Final Synthesis',
];

export default function ATSMatcherView() {
  const [resumeSource, setResumeSource] = useState({ file: null, url: null, name: '', size: null });
  const [trackName, setTrackName] = useState('');
  const [jdMode, setJdMode] = useState('image');
  const [jdFile, setJdFile] = useState(null);
  const [jdPreview, setJdPreview] = useState(null);
  const [jdText, setJdText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [activeJobId, setActiveJobId] = useState(null);
  const [loadedReport, setLoadedReport] = useState(null);
  const jdInputRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, getCurrentUser, updateCredits } = useAuth();

  const stream = useJobStream(activeJobId, {
    onComplete: () => {
      if (getCurrentUser) getCurrentUser();
    },
    onFail: () => {
      if (getCurrentUser) getCurrentUser();
    },
  });

  useEffect(() => {
    if (!jdFile) {
      setJdPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(jdFile);
    setJdPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [jdFile]);

  useEffect(() => {
    const state = location.state;
    if (!state) return;
    if (state.initialImage) {
      const name = String(state.initialImage).split('/').pop() || 'Saved Resume';
      setResumeSource({ file: null, url: state.initialImage, name, size: null });
    }
    if (state.jobId) {
      setActiveJobId(state.jobId);
      setLoadedReport(null);
    } else if (state.data) {
      const dataStatus = String(state.data.status || '').toUpperCase();
      if ((dataStatus === 'ACTIVE' || dataStatus === 'WAITING') && (state.data.jobId || state.data._id)) {
        setActiveJobId(state.data.jobId || state.data._id);
        setLoadedReport(null);
      } else {
        setLoadedReport(state.data);
        setActiveJobId(null);
      }
    }
  }, [location.state]);

  const outOfCredits = user && !user.isPro && (user.credits ?? 0) <= 0;
  const activeReport =
    stream.status === 'COMPLETED' && stream.result
      ? {
          ...(stream.jobData || {}),
          jobId: activeJobId,
          type: 'EVALUATION',
          status: 'COMPLETED',
          result: stream.result,
        }
      : loadedReport;

  const isRunning = isSubmitting || (activeJobId && stream.status !== 'COMPLETED' && stream.status !== 'FAILED');
  const hasResume = Boolean(resumeSource?.file || resumeSource?.url);
  const hasJd = jdMode === 'image' ? Boolean(jdFile) : Boolean(jdText.trim());

  const handleSubmit = async () => {
    setSubmitError(null);
    if (!hasResume) {
      setSubmitError('Select a resume image or choose one from your Vault.');
      return;
    }
    if (!hasJd) {
      setSubmitError(
        jdMode === 'image'
          ? 'Upload a target job description image or switch to Paste JD Text.'
          : 'Paste a target job description before running evaluation.'
      );
      return;
    }
    if (outOfCredits) {
      setSubmitError('You have run out of credits. Upgrade to Pro for unlimited evaluations.');
      return;
    }

    setIsSubmitting(true);
    setLoadedReport(null);
    setActiveJobId(null);

    try {
      const payload = await triggerEvaluation({
        resumeImage: resumeSource.file || undefined,
        resumeImageUrl: !resumeSource.file ? resumeSource.url : undefined,
        jdImage: jdMode === 'image' ? jdFile : undefined,
        jdText: jdMode === 'text' ? jdText.trim() : undefined,
        trackName: trackName.trim() || undefined,
      });
      const jobId = payload?.data?.jobId || payload?.jobId || payload?.data?._id;
      const remaining = payload?.data?.remainingCredits ?? payload?.remainingCredits;
      if (remaining != null && updateCredits) {
        updateCredits(remaining);
      } else if (getCurrentUser) {
        getCurrentUser();
      }
      if (jobId) {
        setActiveJobId(jobId);
      } else if (payload?.data?.result) {
        setLoadedReport(payload.data);
      }
    } catch (err) {
      setSubmitError(err.message || 'Evaluation could not be started.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setActiveJobId(null);
    setLoadedReport(null);
    setSubmitError(null);
    stream.reset();
  };

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-hairline pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            ATS Scorecard
          </h1>
          <p className="text-sm font-normal text-ink-secondary mt-1 leading-[1.6]">
            Extract your resume once, measure deterministic metrics, audit layout risks, and score alignment against the target role.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {activeReport && (
            <GlassButton variant="secondary" size="xs" onClick={handleReset}>
              New Evaluation
            </GlassButton>
          )}
          <GlassButton variant="ghost" size="xs" onClick={() => navigate('/ats-match-history')}>
            <History size={13} strokeWidth={1.6} />
            <span>History</span>
          </GlassButton>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ResumeSourcePicker
          label="Your Resume"
          value={resumeSource}
          onChange={setResumeSource}
          showTrackName
          trackName={trackName}
          onTrackNameChange={setTrackName}
          disabled={isRunning}
        />

        <div className="glass-surface rounded-2xl overflow-hidden flex flex-col">
          <div className="min-h-12 px-4 py-2 border-b border-hairline glass-elevated flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-secondary">
              Job Description
            </span>
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-[10px] glass-input">
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setJdMode('image')}
                className={`px-2.5 py-1 rounded-[8px] text-[11.5px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  jdMode === 'image' ? 'glass-elevated text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Upload JD Image
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setJdMode('text')}
                className={`px-2.5 py-1 rounded-[8px] text-[11.5px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  jdMode === 'text' ? 'glass-elevated text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Paste JD Text
              </button>
            </div>
          </div>

          <input
            ref={jdInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={isRunning}
            aria-label="Upload job description image"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setJdFile(file);
            }}
          />

          <div className="p-4 flex flex-col flex-1">
            {jdMode === 'image' ? (
              jdPreview ? (
                <div className="flex flex-col gap-3 flex-1">
                  <div className="relative h-52 rounded-xl glass-input overflow-hidden flex items-center justify-center p-2">
                    <img
                      src={jdPreview}
                      alt="Job description preview"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-ink truncate">{jdFile?.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <GlassButton
                        variant="secondary"
                        size="xs"
                        disabled={isRunning}
                        onClick={() => jdInputRef.current?.click()}
                        className="!h-7 !px-2.5 !text-xs !rounded-[9px]"
                      >
                        <RefreshCw size={11} strokeWidth={1.7} />
                        <span>Replace</span>
                      </GlassButton>
                      <HoldToDeleteButton
                        compact
                        tooltip="Hold to remove"
                        tooltipPlacement="bottom"
                        ariaLabel="Hold to remove job description image"
                        onDelete={() => {
                          setJdFile(null);
                          if (jdInputRef.current) jdInputRef.current.value = '';
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => jdInputRef.current?.click()}
                  className="flex-1 min-h-[228px] rounded-xl border border-dashed border-hairline-hover glass-input p-6 flex flex-col items-center justify-center text-center gap-2.5 hover:border-brand-border transition-colors duration-150 cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl glass-elevated flex items-center justify-center">
                    <Upload size={17} strokeWidth={1.6} className="text-ink-secondary" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-medium text-ink">Select job description image</p>
                    <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                      JPEG · PNG · WebP
                    </p>
                  </div>
                </button>
              )
            ) : (
              <div className="flex flex-col gap-2 flex-1">
                <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <FileText size={13} />
                  <span>Paste full role requirements and responsibilities</span>
                </div>
                <textarea
                  value={jdText}
                  disabled={isRunning}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste the job description here..."
                  className="glass-input flex-1 min-h-[200px] rounded-xl p-3 text-sm leading-relaxed placeholder:text-ink-muted resize-y"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {submitError && (
        <div className="rounded-2xl bg-danger-soft border border-danger/30 px-4 py-3 flex items-center gap-2.5 text-xs font-medium text-danger">
          <AlertCircle size={15} className="shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {outOfCredits ? (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-danger-soft border border-danger/25 p-5">
          <p className="text-xs font-medium text-danger flex items-center gap-1.5">
            <AlertCircle size={14} strokeWidth={1.75} />
            Out of evaluation credits
          </p>
          <GlassButton as={Link} to="/upgrade" variant="primary" size="sm">
            Upgrade to Pro ($25)
          </GlassButton>
        </div>
      ) : (
        <div className="flex justify-end">
          <PixelGenerateButton
            mode="ats"
            label="Evaluate ATS"
            loadingLabel="Evaluating ATS..."
            isLoading={isRunning}
            onClick={handleSubmit}
          />
        </div>
      )}

      {(activeJobId || isSubmitting) && !activeReport && stream.status !== 'FAILED' && (
        <LiveAgentPipeline
          title="ATS Evaluation Pipeline"
          steps={stream.nodeProgress}
          defaultSteps={EVAL_STEPS}
          status={stream.status || 'WAITING'}
          metrics={stream.metrics}
        />
      )}

      {stream.status === 'FAILED' && (
        <JobErrorRefundNotice
          error={stream.error}
          inputMeta={stream.inputMeta}
          onRetry={handleSubmit}
        />
      )}

      {activeReport && (
        <div className="flex flex-col gap-5 pt-2">
          {stream.status === 'COMPLETED' && stream.metrics && (
            <LiveAgentPipeline
              title="Completed Pipeline Telemetry"
              steps={stream.nodeProgress}
              defaultSteps={EVAL_STEPS}
              status="COMPLETED"
              metrics={stream.metrics}
            />
          )}
          <EvaluationReportView job={activeReport} />
        </div>
      )}
    </div>
  );
}