import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { History, AlertCircle, ShieldCheck } from 'lucide-react';
import { triggerCritique } from '../services/graphcvApi';
import { useJobStream } from '../hooks/useJobStream';
import { useAuth } from '../context/AuthContext';
import ResumeSourcePicker from './shared/ResumeSourcePicker';
import LiveAgentPipeline from './shared/LiveAgentPipeline';
import JobErrorRefundNotice from './shared/JobErrorRefundNotice';
import CritiqueReportView from './shared/CritiqueReportView';
import PixelGenerateButton from './ui/PixelGenerateButton';
import GlassButton from './ui/GlassButton';

const CRITIQUE_STEPS = ['Blueprint Extractor', 'Direct Critique Audit', 'Structured Findings'];

export default function RoasterView() {
  const [resumeSource, setResumeSource] = useState({ file: null, url: null, name: '', size: null });
  const [trackName, setTrackName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [activeJobId, setActiveJobId] = useState(null);
  const [loadedReport, setLoadedReport] = useState(null);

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
          type: 'ROAST',
          status: 'COMPLETED',
          result: stream.result,
        }
      : loadedReport;

  const isRunning = isSubmitting || (activeJobId && stream.status !== 'COMPLETED' && stream.status !== 'FAILED');
  const hasResume = Boolean(resumeSource?.file || resumeSource?.url);

  const handleSubmit = async () => {
    setSubmitError(null);
    if (!hasResume) {
      setSubmitError('Select a resume image or choose one from your Vault.');
      return;
    }
    if (outOfCredits) {
      setSubmitError('You have run out of credits. Upgrade to Pro for unlimited usage.');
      return;
    }

    setIsSubmitting(true);
    setLoadedReport(null);
    setActiveJobId(null);

    try {
      const payload = await triggerCritique({
        resume: resumeSource.file || undefined,
        resumeImageUrl: !resumeSource.file ? resumeSource.url : undefined,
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
      setSubmitError(err.message || 'Critique could not be started.');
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
            Direct Critique
          </h1>
          <p className="text-sm font-normal text-ink-secondary mt-1 leading-[1.6]">
            Candid line-by-line review flagging weak verbs, vague ownership, filler copy, and missing outcomes.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {activeReport && (
            <GlassButton variant="secondary" size="xs" onClick={handleReset}>
              New Critique
            </GlassButton>
          )}
          <GlassButton variant="ghost" size="xs" onClick={() => navigate('/roaster-history')}>
            <History size={13} strokeWidth={1.6} />
            <span>History</span>
          </GlassButton>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 flex flex-col gap-5">
          <ResumeSourcePicker
            label="Your Resume"
            value={resumeSource}
            onChange={setResumeSource}
            showTrackName
            trackName={trackName}
            onTrackNameChange={setTrackName}
            disabled={isRunning}
            accept="image/jpeg,image/png,image/webp,.pdf,.doc,.docx"
          />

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
                Out of credits
              </p>
              <GlassButton as={Link} to="/upgrade" variant="primary" size="sm">
                Upgrade to Pro ($25)
              </GlassButton>
            </div>
          ) : (
            <div className="flex justify-end">
              <PixelGenerateButton
                mode="roast"
                label="Run Critique"
                loadingLabel="Reviewing resume..."
                isLoading={isRunning}
                onClick={handleSubmit}
              />
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-surface rounded-2xl p-6 flex flex-col gap-5">
            <div className="flex items-center gap-2 text-sm font-medium text-ink">
              <ShieldCheck size={15} strokeWidth={1.6} className="text-ink-secondary" />
              <span>Privacy notes</span>
            </div>
            <div className="flex flex-col gap-4 text-[13px] text-ink-secondary leading-[1.6]">
              <div>
                <h3 className="text-xs font-medium text-ink mb-1">Redact personal details</h3>
                <p>Remove phone numbers or addresses before uploading if you prefer.</p>
              </div>
              <div className="pt-4 border-t border-hairline">
                <h3 className="text-xs font-medium text-ink mb-1">Private history</h3>
                <p>Completed critiques stay saved inside your account history.</p>
              </div>
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-ink mb-1.5">
              <AlertCircle size={13} strokeWidth={1.75} className="text-warning" />
              <span>Direct feedback mode</span>
            </div>
            <p className="text-[13px] text-ink-secondary leading-[1.6]">
              Focuses on phrasing clarity, missing metrics, and concrete fixes you can apply immediately.
            </p>
          </div>
        </aside>
      </div>

      {(activeJobId || isSubmitting) && !activeReport && stream.status !== 'FAILED' && (
        <LiveAgentPipeline
          title="Critique Pipeline"
          steps={stream.nodeProgress}
          defaultSteps={CRITIQUE_STEPS}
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
              defaultSteps={CRITIQUE_STEPS}
              status="COMPLETED"
              metrics={stream.metrics}
            />
          )}
          <CritiqueReportView job={activeReport} />
        </div>
      )}
    </div>
  );
}