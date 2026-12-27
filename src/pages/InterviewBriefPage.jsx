import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageSquare, Copy, Check, ChevronDown, ChevronUp, History } from 'lucide-react';
import { triggerInterviewBrief, getInterviewBriefHistory } from '../services/graphcvApi';
import { useJobStream } from '../hooks/useJobStream';
import { useAuth } from '../context/AuthContext';
import { countWords, formatRelativeTime, getStoredSafeString } from '../lib/graphcvV2Utils';
import ResumeSourcePicker from '../components/shared/ResumeSourcePicker';
import LiveAgentPipeline from '../components/shared/LiveAgentPipeline';
import JobErrorRefundNotice from '../components/shared/JobErrorRefundNotice';
import ShareReportButton from '../components/shared/ShareReportButton';
import ExportReportButton from '../components/shared/ExportReportButton';
import GlassButton from '../components/ui/GlassButton';
import PixelGenerateButton from '../components/ui/PixelGenerateButton';

const BRIEF_STEPS = ['Blueprint Extractor', 'Bar Raiser Brief', 'Grounded Outreach'];

export function InterviewBriefReportBody({ job, showActions = true }) {
  const result = job?.result || {};
  const questions = Array.isArray(result.questions) ? result.questions : [];
  const weakAreas = Array.isArray(result.weakest_defensible_areas) ? result.weakest_defensible_areas : [];
  const [tab, setTab] = useState('questions');
  const [expanded, setExpanded] = useState({});
  const [drilled, setDrilled] = useState({});
  const [copiedKey, setCopiedKey] = useState(null);

  const coldEmail = result.cold_email || {};
  const referralDmText =
    typeof result.referral_dm === 'string' ? result.referral_dm : result.referral_dm?.body || '';

  const [emailSubject, setEmailSubject] = useState(coldEmail.subject || '');
  const [emailBody, setEmailBody] = useState(coldEmail.body || '');
  const [dmBody, setDmBody] = useState(referralDmText);

  useEffect(() => {
    setEmailSubject(result.cold_email?.subject || '');
    setEmailBody(result.cold_email?.body || '');
    setDmBody(
      typeof result.referral_dm === 'string' ? result.referral_dm : result.referral_dm?.body || ''
    );
  }, [job]);

  const drilledCount = Object.values(drilled).filter(Boolean).length;
  const allExpanded = questions.length > 0 && questions.every((_, idx) => Boolean(expanded[idx]));

  const toggleAll = () => {
    if (allExpanded) {
      setExpanded({});
    } else {
      const next = {};
      questions.forEach((_, idx) => {
        next[idx] = true;
      });
      setExpanded(next);
    }
  };

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      return;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="glass-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-[12px] glass-input">
          <button
            type="button"
            onClick={() => setTab('questions')}
            className={`px-3 py-1.5 rounded-[9px] text-xs font-medium cursor-pointer transition-colors duration-150 ${
              tab === 'questions' ? 'glass-elevated text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Technical Cross-Examination
          </button>
          <button
            type="button"
            onClick={() => setTab('outreach')}
            className={`px-3 py-1.5 rounded-[9px] text-xs font-medium cursor-pointer transition-colors duration-150 ${
              tab === 'outreach' ? 'glass-elevated text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Grounded Outreach
          </button>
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

      {tab === 'questions' ? (
        <div className="flex flex-col gap-4">
          <div className="glass-surface rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Target Role
                </span>
                <p className="text-base font-semibold text-ink">
                  {result.target_role || 'Engineering Role'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-ink-secondary">
                  {drilledCount} / {questions.length} Drilled
                </span>
                <GlassButton variant="secondary" size="xs" onClick={toggleAll}>
                  {allExpanded ? 'Collapse All' : 'Expand All'}
                </GlassButton>
              </div>
            </div>

            <div className="h-1.5 w-full rounded-full bg-hairline overflow-hidden">
              <div
                className="h-full origin-left bg-success rounded-full transition-transform duration-200"
                style={{
                  transform: `scaleX(${questions.length > 0 ? drilledCount / questions.length : 0})`,
                }}
              />
            </div>

            {weakAreas.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted mr-1">
                  Weakest Areas:
                </span>
                {weakAreas.map((area, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-warning-soft border border-warning/30 font-mono text-[10.5px] text-warning"
                  >
                    {getStoredSafeString(area)}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {questions.map((q, idx) => {
              const isOpen = Boolean(expanded[idx]);
              const isDrilled = Boolean(drilled[idx]);
              const rubrics = Array.isArray(q.strong_hire_rubric) ? q.strong_hire_rubric : [];
              const redFlags = Array.isArray(q.red_flag_answers) ? q.red_flag_answers : [];

              return (
                <div
                  key={idx}
                  className={`glass-surface rounded-2xl p-5 flex flex-col gap-3 transition-[border-color] duration-200 ${
                    isDrilled ? 'border-success/35' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold tabular-nums text-brand">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {q.topic && (
                        <span className="px-2 py-0.5 rounded-md glass-input border border-hairline font-mono text-[10.5px] text-ink-secondary">
                          {q.topic}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setDrilled((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className={`px-2.5 py-1 rounded-md border font-mono text-[10.5px] font-medium cursor-pointer transition-colors duration-150 ${
                        isDrilled
                          ? 'bg-success-soft border-success/35 text-success'
                          : 'glass-input text-ink-muted hover:text-ink'
                      }`}
                    >
                      {isDrilled ? 'Drilled' : 'Mark Drilled'}
                    </button>
                  </div>

                  {q.anchored_to && (
                    <div className="rounded-xl glass-input px-3.5 py-2 border border-hairline">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mr-2">
                        Anchored to:
                      </span>
                      <span className="text-[12.5px] text-ink-secondary">{q.anchored_to}</span>
                    </div>
                  )}

                  <p className="text-[14.5px] font-medium text-ink leading-relaxed">{q.question}</p>

                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:opacity-85 cursor-pointer"
                  >
                    <span>Reveal Strong-Hire Rubric & Red Flags</span>
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>

                  {isOpen && (
                    <div className="pt-3 border-t border-hairline flex flex-col gap-3">
                      {q.what_interviewer_tests && (
                        <div>
                          <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                            What Interviewer Tests
                          </span>
                          <p className="text-[13px] text-ink-secondary leading-relaxed mt-1">
                            {q.what_interviewer_tests}
                          </p>
                        </div>
                      )}

                      {rubrics.length > 0 && (
                        <div className="rounded-xl bg-success-soft/50 border border-success/25 p-3.5 flex flex-col gap-1.5">
                          <span className="font-mono text-[10.5px] uppercase tracking-wider text-success">
                            Strong-Hire Rubric
                          </span>
                          <ul className="flex flex-col gap-1">
                            {rubrics.map((r, rIdx) => (
                              <li key={rIdx} className="text-[13px] text-ink flex items-start gap-2">
                                <Check size={13} className="text-success shrink-0 mt-0.5" />
                                <span>{getStoredSafeString(r)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {redFlags.length > 0 && (
                        <div className="rounded-xl bg-danger-soft/60 border border-danger/25 p-3.5 flex flex-col gap-1.5">
                          <span className="font-mono text-[10.5px] uppercase tracking-wider text-danger">
                            Red-Flag Answers
                          </span>
                          <ul className="flex flex-col gap-1">
                            {redFlags.map((rf, rfIdx) => (
                              <li key={rfIdx} className="text-[13px] text-ink leading-relaxed">
                                • {getStoredSafeString(rf)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {q.follow_up_drill && (
                        <div className="rounded-xl glass-input border border-hairline p-3.5">
                          <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                            Follow-Up Drill
                          </span>
                          <p className="text-[13px] text-ink leading-relaxed mt-1">{q.follow_up_drill}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass-surface rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
                Recruiter Cold Email
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10.5px] tabular-nums text-ink-muted">
                  {countWords(emailBody)} words
                </span>
                <GlassButton
                  variant="secondary"
                  size="xs"
                  onClick={() => handleCopy(`Subject: ${emailSubject}\n\n${emailBody}`, 'email')}
                >
                  {copiedKey === 'email' ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                  <span>{copiedKey === 'email' ? 'Copied' : 'Copy'}</span>
                </GlassButton>
              </div>
            </div>
            <input
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              placeholder="Subject line"
              className="glass-input h-10 rounded-[10px] px-3 text-sm font-medium text-ink"
            />
            <textarea
              rows={9}
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              className="glass-input rounded-[10px] p-3 text-sm leading-relaxed text-ink resize-y"
            />
          </div>

          <div className="glass-surface rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
                Referral DM
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10.5px] tabular-nums text-ink-muted">
                  {countWords(dmBody)} words
                </span>
                <GlassButton
                  variant="secondary"
                  size="xs"
                  onClick={() => handleCopy(dmBody, 'dm')}
                >
                  {copiedKey === 'dm' ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                  <span>{copiedKey === 'dm' ? 'Copied' : 'Copy'}</span>
                </GlassButton>
              </div>
            </div>
            <textarea
              rows={11}
              value={dmBody}
              onChange={(e) => setDmBody(e.target.value)}
              className="glass-input rounded-[10px] p-3 text-sm leading-relaxed text-ink resize-y"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function InterviewBriefPage() {
  const { user, updateCredits, getCurrentUser } = useAuth();
  const location = useLocation();
  const jdFileRef = useRef(null);

  const [source, setSource] = useState(
    location.state?.initialImage ? { file: null, url: location.state.initialImage, name: 'Vault Resume', size: null } : null
  );
  const [targetRole, setTargetRole] = useState('');
  const [jdMode, setJdMode] = useState('none');
  const [jdText, setJdText] = useState('');
  const [jdImage, setJdImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [activeJobId, setActiveJobId] = useState(location.state?.jobId || null);
  const [selectedReport, setSelectedReport] = useState(location.state?.data || null);
  const [history, setHistory] = useState([]);

  const loadHistory = async () => {
    try {
      const payload = await getInterviewBriefHistory();
      setHistory(Array.isArray(payload?.data) ? payload.data : []);
    } catch {
      return;
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const stream = useJobStream(activeJobId, {
    onComplete: (job) => {
      setSelectedReport(job);
      loadHistory();
      if (getCurrentUser) getCurrentUser();
    },
    onFail: () => {
      if (getCurrentUser) getCurrentUser();
    },
  });

  const handleGenerate = async () => {
    if (!source?.file && !source?.url) {
      setSubmitError('Please upload a resume image or select one from your Vault.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    setSelectedReport(null);
    try {
      const payload = await triggerInterviewBrief({
        resumeImage: source.file || undefined,
        resumeImageUrl: source.url || undefined,
        targetRole: targetRole.trim() || undefined,
        jdText: jdMode === 'text' ? jdText.trim() || undefined : undefined,
        jdImage: jdMode === 'image' ? jdImage || undefined : undefined,
      });
      if (payload?.remainingCredits != null) updateCredits(payload.remainingCredits);
      const jobId = payload?.jobId || payload?.data?.jobId || payload?.data?._id;
      if (jobId) {
        setActiveJobId(jobId);
      } else if (payload?.data?.result) {
        setSelectedReport(payload.data);
        loadHistory();
      }
    } catch (err) {
      setSubmitError(err.message || 'Could not generate interview brief.');
    } finally {
      setSubmitting(false);
    }
  };

  const outOfCredits = user && !user.isPro && (user.credits ?? 0) <= 0;
  const activeReport = selectedReport || (stream.status === 'COMPLETED' ? stream.jobData : null);

  return (
    <div className="flex flex-col gap-7 pb-12">
      <header className="flex flex-col gap-1.5 border-b border-hairline pb-6">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-brand">
          <MessageSquare size={13} />
          <span>Strategy & Prep</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-ink">
          Interview Brief & Outreach
        </h1>
        <p className="text-sm text-ink-secondary leading-relaxed max-w-2xl">
          Prepare for bar-raiser cross-examination questions anchored to your resume alongside grounded recruiter outreach.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <ResumeSourcePicker
            label="Resume Image"
            value={source}
            onChange={setSource}
            disabled={submitting || outOfCredits}
          />

          <div className="glass-surface rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                Target Role (Optional)
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Full-Stack Engineer"
                className="glass-input h-10 rounded-[10px] px-3 text-sm placeholder:text-ink-muted"
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                  Job Description Context
                </span>
                <div className="inline-flex items-center p-0.5 rounded-[10px] glass-input">
                  {[
                    { id: 'none', label: 'No JD' },
                    { id: 'text', label: 'Paste JD Text' },
                    { id: 'image', label: 'Upload JD Image' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setJdMode(opt.id)}
                      className={`px-2.5 py-1 rounded-[8px] text-[11.5px] font-medium cursor-pointer transition-colors duration-150 ${
                        jdMode === opt.id ? 'glass-elevated text-ink' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {jdMode === 'text' && (
                <textarea
                  rows={4}
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste target job description here..."
                  className="glass-input rounded-[10px] p-3 text-sm placeholder:text-ink-muted resize-y"
                />
              )}
              {jdMode === 'image' && (
                <div className="flex items-center justify-between gap-3 rounded-xl glass-input border border-dashed border-hairline-hover p-3">
                  <span className="text-xs text-ink-secondary truncate">
                    {jdImage ? jdImage.name : 'No JD image selected'}
                  </span>
                  <input
                    ref={jdFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setJdImage(e.target.files?.[0] || null)}
                  />
                  <GlassButton
                    variant="secondary"
                    size="xs"
                    onClick={() => jdFileRef.current?.click()}
                  >
                    {jdImage ? 'Replace' : 'Choose Image'}
                  </GlassButton>
                </div>
              )}
            </div>
          </div>

          {submitError && <p className="text-xs text-danger">{submitError}</p>}

          <div className="flex justify-end">
            {outOfCredits ? (
              <GlassButton as={Link} to="/upgrade" variant="primary" size="sm">
                Upgrade to Pro ($25)
              </GlassButton>
            ) : (
              <PixelGenerateButton
                mode="enhancer"
                label="Generate Interview Brief & Outreach"
                loadingLabel="Generating brief..."
                isLoading={submitting || stream.isStreaming}
                onClick={handleGenerate}
              />
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <LiveAgentPipeline
            steps={stream.nodeProgress}
            defaultSteps={BRIEF_STEPS}
            status={stream.status}
            metrics={stream.metrics}
          />
        </div>
      </div>

      {stream.status === 'FAILED' && (
        <JobErrorRefundNotice
          error={stream.error}
          inputMeta={stream.inputMeta}
          onRetry={handleGenerate}
        />
      )}

      {activeReport && <InterviewBriefReportBody job={activeReport} />}

      {history.length > 0 && (
        <section className="flex flex-col gap-3 pt-4 border-t border-hairline">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            <History size={13} />
            <span>Recent Interview Briefs</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.map((item) => (
              <button
                key={item._id || item.jobId}
                type="button"
                onClick={() => {
                  setActiveJobId(null);
                  setSelectedReport(item);
                }}
                className="glass-surface-hover rounded-2xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">
                    {item.result?.target_role || 'Interview Brief'}
                  </p>
                  <p className="font-mono text-[11px] text-ink-muted tabular-nums mt-0.5">
                    {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
                <span className="font-mono text-xs font-medium tabular-nums text-brand shrink-0">
                  {Array.isArray(item.result?.questions) ? `${item.result.questions.length} Qs` : item.status}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
