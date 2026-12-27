import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { History, AlertCircle, ShieldCheck, Lightbulb } from 'lucide-react';
import { triggerEnhancement } from '../services/graphcvApi';
import { useJobStream } from '../hooks/useJobStream';
import { useAuth } from '../context/AuthContext';
import ResumeSourcePicker from './shared/ResumeSourcePicker';
import LiveAgentPipeline from './shared/LiveAgentPipeline';
import JobErrorRefundNotice from './shared/JobErrorRefundNotice';
import EnhancementReportView from './shared/EnhancementReportView';
import PixelGenerateButton from './ui/PixelGenerateButton';
import GlassButton from './ui/GlassButton';

const ENHANCE_STEPS = [
  'Blueprint Extractor',
  'Content Review',
  'Impact Polish',
  'JD Alignment & LaTeX',
  'Final Synthesis',
];

export default function EnhancerView() {
  const [resumeSource, setResumeSource] = useState({ file: null, url: null, name: '', size: null });
  const [trackName, setTrackName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jdText, setJdText] = useState('');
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
          type: 'ENHANCEMENT',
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
      const payload = await triggerEnhancement({
        resumeImage: resumeSource.file || undefined,
        resumeImageUrl: !resumeSource.file ? resumeSource.url : undefined,
        targetRole: targetRole.trim() || undefined,
        jdText: jdText.trim() || undefined,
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
      setSubmitError(err.message || 'Enhancement could not be started.');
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
            JD Tailor &amp; LaTeX
          </h1>
          <p className="text-sm font-normal text-ink-secondary mt-1 leading-[1.6]">
            Rewrite bullets with zero fabrication, separate reframeable skills from true gaps, and export Overleaf-ready LaTeX snippets.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {activeReport && (
            <GlassButton variant="secondary" size="xs" onClick={handleReset}>
              New Enhancement
            </GlassButton>
          )}
          <GlassButton variant="ghost" size="xs" onClick={() => navigate('/enhancer-history')}>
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
          />

          <div className="glass-surface rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                Target Role (Optional)
              </label>
              <input
                type="text"
                value={targetRole}
                disabled={isRunning}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Backend Engineer, Frontend Intern"
                className="glass-input h-10 rounded-[10px] px-3 text-sm placeholder:text-ink-muted"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                Paste Target JD Text (Optional)
              </label>
              <textarea
                value={jdText}
                disabled={isRunning}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste job requirements to tailor bullet phrasing and detect true skill gaps..."
                className="glass-input min-h-[140px] rounded-xl p-3 text-sm leading-relaxed placeholder:text-ink-muted resize-y"
              />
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
                Out of credits
              </p>
              <GlassButton as={Link} to="/upgrade" variant="primary" size="sm">
                Upgrade to Pro ($25)
              </GlassButton>
            </div>
          ) : (
            <div className="flex justify-end">
              <PixelGenerateButton
                mode="enhancer"
                label="Enhance Resume"
                loadingLabel="Enhancing resume..."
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
              <span>Zero Fabrication</span>
            </div>
            <div className="flex flex-col gap-4 text-[13px] text-ink-secondary leading-[1.6]">
              <div>
                <h3 className="text-xs font-medium text-ink mb-1">Grounded rewrites</h3>
                <p>Bullets are sharpened using only skills and outcomes evidenced on your resume.</p>
              </div>
              <div className="pt-4 border-t border-hairline">
                <h3 className="text-xs font-medium text-ink mb-1">Gap honesty</h3>
                <p>Unverified JD requirements are flagged as true skill gaps instead of hallucinated.</p>
              </div>
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-ink mb-1.5">
              <Lightbulb size={13} strokeWidth={1.75} className="text-ink-secondary" />
              <span>Overleaf workflow</span>
            </div>
            <p className="text-[13px] text-ink-secondary leading-[1.6]">
              Copy generated LaTeX blocks straight into the LaTeX Editor or Overleaf to compile your updated PDF.
            </p>
          </div>
        </aside>
      </div>

      {(activeJobId || isSubmitting) && !activeReport && stream.status !== 'FAILED' && (
        <LiveAgentPipeline
          title="Enhancement Pipeline"
          steps={stream.nodeProgress}
          defaultSteps={ENHANCE_STEPS}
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
              defaultSteps={ENHANCE_STEPS}
              status="COMPLETED"
              metrics={stream.metrics}
            />
          )}
          <EnhancementReportView job={activeReport} />
        </div>
      )}
    </div>
  );
}