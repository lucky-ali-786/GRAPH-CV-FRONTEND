import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  History,
  Image as ImageIcon,
  Clock,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Check,
} from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PixelGenerateButton from './ui/PixelGenerateButton';
import GlassButton from './ui/GlassButton';
import HoldToDeleteButton from './ui/HoldToDeleteButton';
import { AnimatedScanJdIcon } from './icons/AnimatedIcons';
import { EASE_SILKY } from '../lib/motion';

const REVIEW_STEPS = [
  { id: 'n1', name: 'Content Review' },
  { id: 'n2', name: 'Impact Polish' },
  { id: 'n3', name: 'JD Alignment' },
];

const EASE_OUT = EASE_SILKY;

function PipelineStrip({ stage }) {
  const isActive = stage === 'running';
  const isStaged = stage === 'staged';

  return (
    <div className="glass-surface rounded-2xl p-5">
      <div className="flex items-center justify-between border-b border-hairline pb-3 mb-4">
        <span className="text-[13px] font-medium text-ink">Review steps</span>
        <span className="text-xs text-ink-muted">
          {isActive ? 'Comparing documents...' : isStaged ? 'Ready to run' : 'Waiting for images'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {REVIEW_STEPS.map((step) => (
            <div
              key={step.id}
              className={`rounded-xl border px-3 py-3 transition-colors duration-200 flex items-center justify-between gap-2 ${
                isActive
                  ? 'border-brand-border bg-brand-soft'
                  : isStaged
                  ? 'glass-elevated border-hairline-hover'
                  : 'glass-input'
              }`}
            >
              <p className="text-xs font-medium text-ink">{step.name}</p>
              {isActive && <Loader2 size={12} className="animate-spin text-brand shrink-0" />}
              {isStaged && <Check size={12} className="text-success shrink-0" />}
            </div>
          ))}
        </div>

        <div className="hidden md:flex items-center justify-center text-ink-muted">
          <ArrowRight size={14} strokeWidth={1.6} />
        </div>

        <div
          className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-200 ${
            isActive
              ? 'border-brand-border bg-brand-soft'
              : 'glass-elevated'
          }`}
        >
          <div>
            <p className="text-xs font-medium text-ink">Final Verdict</p>
            <p className="text-[11px] text-ink-muted mt-0.5">Match score and summary</p>
          </div>
          <span className="text-xs text-ink-secondary font-medium">
            {isActive ? 'Working...' : 'Combined'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ATSMatcherView() {
  const [activeTab, setActiveTab] = useState('match');
  const [resumeImg, setResumeImg] = useState(null);
  const [jdImg, setJdImg] = useState(null);
  const [resumePreview, setResumePreview] = useState(null);
  const [jdPreview, setJdPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingEvaluations, setPendingEvaluations] = useState([]);
  const [loadingPending, setLoadingPending] = useState(false);
  const resumeInputRef = useRef(null);
  const jdInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, getCurrentUser } = useAuth();

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (!resumeImg) {
      setResumePreview(null);
      return;
    }
    const url = URL.createObjectURL(resumeImg);
    setResumePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [resumeImg]);

  useEffect(() => {
    if (!jdImg) {
      setJdPreview(null);
      return;
    }
    const url = URL.createObjectURL(jdImg);
    setJdPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [jdImg]);

  useEffect(() => {
    const loadInitialImage = async () => {
      if (location.state?.initialImage) {
        try {
          setIsUploading(true);
          const response = await fetch(location.state.initialImage);
          const blob = await response.blob();
          const filename = location.state.initialImage.split('/').pop() || 'resume.png';
          const loadedFile = new File([blob], filename, { type: blob.type || 'image/png' });
          setResumeImg(loadedFile);
        } catch (error) {
          console.error('Failed to download dispatched resume:', error);
        } finally {
          setIsUploading(false);
        }
      }
    };
    loadInitialImage();
  }, [location.state]);

  useEffect(() => {
    let interval;
    if (activeTab === 'pending') {
      fetchActiveEvaluations();
      interval = setInterval(fetchActiveEvaluations, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTab]);

  const fetchActiveEvaluations = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/resume/api/v1/active/evaluations`, {
        credentials: 'include',
      });
      const result = await response.json();
      if (result.success && result.data) {
        setPendingEvaluations(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch active evaluations:', error);
    } finally {
      setLoadingPending(false);
    }
  };

  const handleFileUpload = (e, target) => {
    if (e.target.files && e.target.files[0]) {
      if (target === 'resume') setResumeImg(e.target.files[0]);
      if (target === 'jd') setJdImg(e.target.files[0]);
    }
  };

  const handleInitializeMatch = async () => {
    if (!resumeImg || !jdImg) {
      alert('Please select both a Resume image and a Job Description image.');
      return;
    }
    if (user && !user.isPro && (user.credits ?? 0) <= 0) {
      alert('You have run out of credits. Please upgrade to PRO for unlimited usage!');
      return;
    }
    setIsUploading(true);

    const formData = new FormData();
    formData.append('resumeImage', resumeImg);
    formData.append('jdImage', jdImg);

    try {
      const response = await fetch(`${API_BASE_URL}/resume/api/v1/evaluate`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      if (response.ok) {
        setActiveTab('pending');
        setResumeImg(null);
        setJdImg(null);
        if (getCurrentUser) getCurrentUser();
      } else {
        const result = await response.json();
        alert(result.message || 'Evaluation initiation failed');
      }
    } catch (error) {
      alert('Network error. Check backend connection.');
    } finally {
      setIsUploading(false);
    }
  };

  const outOfCredits = user && !user.isPro && (user.credits ?? 0) <= 0;

  const renderDropzone = ({
    label,
    filename,
    hint,
    previewUrl,
    inputRef,
    ariaLabel,
    onChange,
    onClear,
  }) => (
    <div
      className={`glass-surface rounded-2xl overflow-hidden flex flex-col transition-[border-color] duration-150 ${
        previewUrl ? 'border-brand-border' : ''
      }`}
    >
      <div className="h-11 px-4 border-b border-hairline glass-elevated flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-ink">{label}</span>
        {previewUrl && (
          <div className="flex items-center gap-1.5">
            <GlassButton
              variant="secondary"
              size="xs"
              onClick={() => inputRef.current?.click()}
              className="!h-7 !px-2.5 !text-xs !rounded-[9px]"
            >
              <RefreshCw size={11} strokeWidth={1.7} />
              <span>Replace</span>
            </GlassButton>
            <HoldToDeleteButton
              compact
              tooltip="Hold to remove"
              tooltipPlacement="bottom"
              ariaLabel={`Hold to remove ${label.toLowerCase()}`}
              onDelete={onClear}
            />
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        aria-label={ariaLabel}
        className="hidden"
        onChange={onChange}
        accept="image/*"
      />

      {previewUrl ? (
        <div className="p-4 flex flex-col gap-3 flex-1">
          <div className="relative h-56 rounded-xl overflow-hidden glass-input flex items-center justify-center p-2">
            <img
              src={previewUrl}
              alt={`${label} preview`}
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-ink truncate">{filename}</span>
            <span className="font-medium text-success shrink-0">Added</span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex-1 min-h-[268px] p-8 flex flex-col items-center justify-center text-center gap-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors duration-150 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-xl glass-input flex items-center justify-center">
            <ImageIcon size={19} strokeWidth={1.6} className="text-ink-secondary" />
          </div>
          <div>
            <p className="text-sm font-medium text-ink">Select {label.toLowerCase()}</p>
            <p className="text-xs text-ink-secondary mt-1">{hint}</p>
          </div>
          <span className="mt-2 glass-btn-secondary inline-flex items-center justify-center h-9 px-4 rounded-[12px] text-[13px] font-medium">
            Choose image
          </span>
        </button>
      )}
    </div>
  );

  const stage = isUploading ? 'running' : resumeImg && jdImg ? 'staged' : 'idle';

  const renderActiveWorkspace = () => (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {renderDropzone({
          label: 'Your Resume',
          filename: resumeImg?.name || '',
          hint: 'Upload a clear screenshot or photo of your resume',
          previewUrl: resumePreview,
          inputRef: resumeInputRef,
          ariaLabel: 'Upload resume image',
          onChange: (e) => handleFileUpload(e, 'resume'),
          onClear: () => {
            setResumeImg(null);
            if (resumeInputRef.current) resumeInputRef.current.value = '';
          },
        })}

        {renderDropzone({
          label: 'Job Description',
          filename: jdImg?.name || '',
          hint: 'Upload a screenshot of the role you are applying for',
          previewUrl: jdPreview,
          inputRef: jdInputRef,
          ariaLabel: 'Upload job description image',
          onChange: (e) => handleFileUpload(e, 'jd'),
          onClear: () => {
            setJdImg(null);
            if (jdInputRef.current) jdInputRef.current.value = '';
          },
        })}
      </div>

      <PipelineStrip stage={stage} />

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
            isLoading={isUploading}
            onClick={handleInitializeMatch}
          />
        </div>
      )}
    </div>
  );

  const renderPendingMatches = () => (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-base font-semibold tracking-[-0.015em] text-ink">In progress</h2>
        <p className="text-[13.5px] text-ink-secondary mt-0.5 leading-[1.6]">
          Live status of your resume and job description comparisons.
        </p>
      </div>

      {loadingPending ? (
        <div className="flex flex-col gap-3">
          {[1, 2].map((key) => (
            <div key={key} className="h-24 rounded-2xl glass-surface animate-pulse" />
          ))}
        </div>
      ) : pendingEvaluations.length === 0 ? (
        <div className="glass-surface rounded-2xl p-12 text-center flex flex-col items-center gap-4">
          <p className="text-sm text-ink-secondary">No evaluations running right now.</p>
          <GlassButton variant="secondary" size="sm" onClick={() => setActiveTab('match')}>
            Start an evaluation
          </GlassButton>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <PipelineStrip stage="running" />
          {pendingEvaluations.map((req) => (
            <div
              key={req.jobId}
              className="glass-surface rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl glass-input flex items-center justify-center shrink-0">
                  <Loader2 className="text-brand animate-spin" size={16} strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-ink truncate">Alignment evaluation</h3>
                  <p className="text-xs text-ink-muted mt-0.5 flex items-center gap-1.5">
                    <Clock size={12} strokeWidth={1.6} />
                    Comparing your resume with target role...
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center text-xs font-medium text-brand">
                In progress
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-hairline pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            ATS Match
          </h1>
          <p className="text-sm font-normal text-ink-secondary mt-1 leading-[1.6]">
            Compare your resume against a target job description for a clear match score and action plan.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-[13px] glass-surface self-start md:self-auto">
          <GlassButton
            variant={activeTab === 'match' ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => setActiveTab('match')}
            icon={AnimatedScanJdIcon}
          >
            Evaluate
          </GlassButton>
          <GlassButton
            variant={activeTab === 'pending' ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => setActiveTab('pending')}
          >
            <Clock size={13} strokeWidth={1.6} />
            <span>In progress</span>
          </GlassButton>
          <GlassButton
            variant="ghost"
            size="xs"
            onClick={() => navigate('/ats-match-history')}
          >
            <History size={13} strokeWidth={1.6} />
            <span>History</span>
          </GlassButton>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
        >
          {activeTab === 'match' && renderActiveWorkspace()}
          {activeTab === 'pending' && renderPendingMatches()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}