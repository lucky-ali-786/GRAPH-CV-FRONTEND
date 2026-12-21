import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lightbulb,
  History,
  Clock,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Image as ImageIcon,
  RefreshCw,
  ArrowRight,
  Check,
} from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PixelGenerateButton from './ui/PixelGenerateButton';
import GlassButton from './ui/GlassButton';
import HoldToDeleteButton from './ui/HoldToDeleteButton';
import { AnimatedGraphNodesIcon } from './icons/AnimatedIcons';
import { EASE_SILKY } from '../lib/motion';

const ENHANCE_STAGES = [
  { id: 'n1', name: 'Content Review', threshold: 25 },
  { id: 'n2', name: 'Impact Polish', threshold: 55 },
  { id: 'n3', name: 'JD Alignment', threshold: 80 },
];

const EASE_OUT = EASE_SILKY;

export default function EnhancerView() {
  const [activeTab, setActiveTab] = useState('enhance');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeJobs, setActiveJobs] = useState([]);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, getCurrentUser } = useAuth();

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const loadInitialImage = async () => {
      if (location.state?.initialImage) {
        try {
          setIsUploading(true);
          const response = await fetch(location.state.initialImage);
          const blob = await response.blob();
          const filename = location.state.initialImage.split('/').pop() || 'resume.png';
          const loadedFile = new File([blob], filename, { type: blob.type || 'image/png' });
          setFile(loadedFile);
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
      fetchActiveJobs();
      interval = setInterval(fetchActiveJobs, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTab]);

  const fetchActiveJobs = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/resume/api/v1/active/enhancements`, {
        credentials: 'include',
      });
      const result = await response.json();
      if (result.success && result.data) {
        setActiveJobs(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch active enhancements:', error);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleEnhance = async () => {
    if (!file) return;
    if (user && !user.isPro && (user.credits ?? 0) <= 0) {
      alert('You have run out of credits. Please upgrade to PRO for unlimited usage!');
      return;
    }
    setIsUploading(true);

    const formData = new FormData();
    formData.append('resumeImage', file);

    try {
      const response = await fetch(`${API_BASE_URL}/resume/api/v1/enhance`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      const result = await response.json();

      if (response.ok) {
        setActiveTab('pending');
        setFile(null);
        if (getCurrentUser) getCurrentUser();
      } else {
        alert(result.message || 'Enhancement deployment failed.');
      }
    } catch (error) {
      alert('Network error. Ensure backend is active and authorized.');
    } finally {
      setIsUploading(false);
    }
  };

  const outOfCredits = user && !user.isPro && (user.credits ?? 0) <= 0;

  const renderActiveWorkspace = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-8 flex flex-col gap-5">
        <div className="glass-surface rounded-2xl overflow-hidden flex flex-col">
          <div className="h-11 px-4 border-b border-hairline glass-elevated flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-ink">Your Resume</span>
            {previewUrl && (
              <div className="flex items-center gap-1.5">
                <GlassButton
                  variant="secondary"
                  size="xs"
                  onClick={() => fileInputRef.current?.click()}
                  className="!h-7 !px-2.5 !text-xs !rounded-[9px]"
                >
                  <RefreshCw size={11} strokeWidth={1.7} />
                  <span>Replace</span>
                </GlassButton>
                <HoldToDeleteButton
                  compact
                  tooltip="Hold to remove"
                  tooltipPlacement="bottom"
                  ariaLabel="Hold to remove resume image"
                  onDelete={() => {
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                />
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            aria-label="Upload resume image to enhance"
            className="hidden"
            onChange={handleFileChange}
            accept="image/*"
            disabled={outOfCredits}
          />

          {previewUrl ? (
            <div className="p-5 flex flex-col gap-4">
              <div className="h-64 rounded-xl overflow-hidden glass-input flex items-center justify-center p-2">
                <img
                  src={previewUrl}
                  alt="Resume preview"
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-ink-secondary truncate">{file.name}</span>
                {outOfCredits ? (
                  <GlassButton as={Link} to="/upgrade" variant="primary" size="sm">
                    Upgrade to Pro ($25)
                  </GlassButton>
                ) : (
                  <PixelGenerateButton
                    mode="enhancer"
                    label="Enhance Resume"
                    loadingLabel="Enhancing resume..."
                    isLoading={isUploading}
                    onClick={handleEnhance}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="p-10 sm:p-12 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-11 h-11 rounded-xl glass-input flex items-center justify-center">
                <ImageIcon size={19} strokeWidth={1.6} className="text-ink-secondary" />
              </div>
              <h2 className="text-base font-medium text-ink">Upload your resume image</h2>
              <p className="text-[13.5px] font-normal text-ink-secondary max-w-md leading-[1.6]">
                Three focused reviewers refine your experience, projects, and achievements before combining their suggestions.
              </p>

              {outOfCredits ? (
                <div className="flex flex-col items-center gap-2.5 mt-2">
                  <p className="text-xs font-medium text-danger flex items-center gap-1.5">
                    <AlertCircle size={13} strokeWidth={1.75} />
                    Out of credits
                  </p>
                  <GlassButton as={Link} to="/upgrade" variant="primary" size="sm">
                    Upgrade to Pro ($25)
                  </GlassButton>
                </div>
              ) : (
                <GlassButton
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2"
                >
                  Choose image
                </GlassButton>
              )}
            </div>
          )}
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <div className="flex items-center justify-between border-b border-hairline pb-3 mb-4">
            <span className="text-[13px] font-medium text-ink">Review steps</span>
            <span className="text-xs text-ink-muted">
              {isUploading ? 'Starting review...' : file ? 'Ready to run' : 'Waiting for image'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {ENHANCE_STAGES.map((stage) => (
                <div
                  key={stage.id}
                  className={`rounded-xl border px-3 py-3 transition-colors duration-150 ${
                    isUploading
                      ? 'border-brand-border bg-brand-soft'
                      : file
                      ? 'glass-elevated border-hairline-hover'
                      : 'glass-input'
                  }`}
                >
                  <p className="text-xs font-medium text-ink">{stage.name}</p>
                </div>
              ))}
            </div>
            <div className="hidden md:flex items-center justify-center text-ink-muted">
              <ArrowRight size={14} strokeWidth={1.6} />
            </div>
            <div className="rounded-xl glass-elevated px-3.5 py-3">
              <p className="text-xs font-medium text-ink">Final Verdict</p>
              <p className="text-[11px] text-ink-muted mt-0.5">Combined rewrites</p>
            </div>
          </div>
        </div>
      </div>

      <aside className="lg:col-span-4 flex flex-col gap-4">
        <div className="glass-surface rounded-2xl p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <ShieldCheck size={15} strokeWidth={1.6} className="text-ink-secondary" />
            Privacy notes
          </div>
          <div className="flex flex-col gap-4 text-[13px] text-ink-secondary leading-[1.6]">
            <div>
              <h3 className="text-xs font-medium text-ink mb-1">Contact redaction</h3>
              <p>Removing phone numbers or addresses does not affect rewrite quality.</p>
            </div>
            <div className="pt-4 border-t border-hairline">
              <h3 className="text-xs font-medium text-ink mb-1">Private archive</h3>
              <p>Results stay saved inside your account history.</p>
            </div>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-ink mb-1.5">
            <Lightbulb size={13} strokeWidth={1.75} className="text-ink-secondary" />
            Export workflow
          </div>
          <p className="text-[13px] text-ink-secondary leading-[1.6]">
            Copy upgraded bullets into the LaTeX Editor to build and export your updated PDF.
          </p>
        </div>
      </aside>
    </div>
  );

  const renderActiveJobs = () => (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-base font-semibold tracking-[-0.015em] text-ink">In progress</h2>
        <p className="text-[13.5px] text-ink-secondary mt-0.5 leading-[1.6]">
          Live progress as your resume moves through review and final polish.
        </p>
      </div>

      {activeJobs.length === 0 ? (
        <div className="glass-surface rounded-2xl p-12 text-center flex flex-col items-center gap-4">
          <p className="text-sm text-ink-secondary">No enhancements running right now.</p>
          <GlassButton variant="secondary" size="sm" onClick={() => setActiveTab('enhance')}>
            Start enhancement
          </GlassButton>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {activeJobs.map((req, idx) => {
            const pct = Math.max(0, Math.min(100, Number(req.progress) || 0));
            return (
              <div
                key={req.jobId || idx}
                className="glass-surface rounded-2xl p-5 flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl glass-input flex items-center justify-center shrink-0">
                      <Loader2 className="text-brand animate-spin" size={16} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-ink truncate">Resume enhancement</h3>
                      <p className="text-xs text-ink-muted mt-0.5">Preparing final suggestions...</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5 min-w-[180px]">
                    <span className="font-mono text-xs font-medium tabular-nums text-ink">{pct}%</span>
                    <div className="w-full sm:w-44 h-1.5 bg-hairline rounded-full overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: pct / 100 }}
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                        className="h-full w-full origin-left bg-brand"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-hairline">
                  {ENHANCE_STAGES.map((stage) => {
                    const done = pct >= stage.threshold;
                    return (
                      <div
                        key={stage.id}
                        className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                          done
                            ? 'border-success/30 bg-success-soft text-ink'
                            : 'glass-input text-ink-muted'
                        }`}
                      >
                        <span className="truncate font-medium">{stage.name}</span>
                        {done && <Check size={12} className="text-success shrink-0" />}
                      </div>
                    );
                  })}
                  <div
                    className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                      pct >= 100
                        ? 'border-success/30 bg-success-soft text-ink'
                        : 'glass-input text-ink-muted'
                    }`}
                  >
                    <span className="truncate font-medium">Final Verdict</span>
                    {pct >= 100 && <Check size={12} className="text-success shrink-0" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-hairline pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            Enhancer
          </h1>
          <p className="text-sm font-normal text-ink-secondary mt-1 leading-[1.6]">
            Upload your resume image to sharpen wording and quantify outcomes.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-[13px] glass-surface self-start md:self-auto">
          <GlassButton
            variant={activeTab === 'enhance' ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => setActiveTab('enhance')}
            icon={AnimatedGraphNodesIcon}
          >
            Enhance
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
            onClick={() => navigate('/enhancer-history')}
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
          {activeTab === 'enhance' && renderActiveWorkspace()}
          {activeTab === 'pending' && renderActiveJobs()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}