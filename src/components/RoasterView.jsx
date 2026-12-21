import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Upload,
  AlertCircle,
  History,
  Clock,
  FileText,
  Loader2,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PixelGenerateButton from './ui/PixelGenerateButton';
import GlassButton from './ui/GlassButton';
import HoldToDeleteButton from './ui/HoldToDeleteButton';
import { AnimatedRoastIcon } from './icons/AnimatedIcons';
import { EASE_SILKY, DURATION } from '../lib/motion';

const EASE_OUT = EASE_SILKY;

export default function RoasterView() {
  const [activeTab, setActiveTab] = useState('analyze');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loadingPending, setLoadingPending] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, getCurrentUser } = useAuth();

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (!file || !file.type?.startsWith('image/')) {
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
      fetchActiveRoasts();
      interval = setInterval(fetchActiveRoasts, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTab]);

  const fetchActiveRoasts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/resume/api/v1/active/roasts`, {
        credentials: 'include',
      });
      const result = await response.json();
      if (result.success && result.data) {
        setPendingRequests(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch active roasts:', error);
    } finally {
      setLoadingPending(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    if (user && !user.isPro && (user.credits ?? 0) <= 0) {
      alert('You have run out of credits. Please upgrade to PRO for unlimited usage!');
      return;
    }
    setIsUploading(true);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await fetch(`${API_BASE_URL}/resume/api/v1/upload`, {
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
        alert(result.message || 'Upload failed');
      }
    } catch (error) {
      alert('Error uploading file. Please check your network connection.');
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
            {file && (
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
                  ariaLabel="Hold to remove resume file"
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
            aria-label="Upload resume file"
            className="hidden"
            onChange={handleFileChange}
            accept="image/*,.pdf,.doc,.docx"
            disabled={outOfCredits}
          />

          {file ? (
            <div className="p-5 flex flex-col gap-4">
              {previewUrl ? (
                <div className="h-64 rounded-xl overflow-hidden glass-input flex items-center justify-center p-2">
                  <img
                    src={previewUrl}
                    alt="Resume preview"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
              ) : (
                <div className="h-36 rounded-xl glass-input flex flex-col items-center justify-center gap-2 p-6">
                  <FileText size={22} strokeWidth={1.5} className="text-ink-secondary" />
                  <span className="text-xs font-medium text-ink truncate max-w-full">{file.name}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-ink-secondary truncate">{file.name}</span>
                {outOfCredits ? (
                  <GlassButton as={Link} to="/upgrade" variant="primary" size="sm">
                    Upgrade to Pro ($25)
                  </GlassButton>
                ) : (
                  <PixelGenerateButton
                    mode="roast"
                    label="Generate Roast"
                    loadingLabel="Roasting resume..."
                    isLoading={isUploading}
                    onClick={handleUpload}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="p-10 sm:p-12 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-11 h-11 rounded-xl glass-input flex items-center justify-center">
                <Upload size={19} strokeWidth={1.6} className="text-ink-secondary" />
              </div>
              <h2 className="text-base font-medium text-ink">Upload your resume</h2>
              <p className="text-[13.5px] font-normal text-ink-secondary max-w-md leading-[1.6]">
                Get candid feedback on vague phrasing, weak verbs, and missing measurable outcomes.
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
                  Choose file
                </GlassButton>
              )}
            </div>
          )}
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <div className="flex items-center justify-between border-b border-hairline pb-3 mb-4">
            <span className="text-[13px] font-medium text-ink">How it works</span>
            <span className="text-xs text-ink-muted">
              {isUploading ? 'Sending for review...' : file ? 'Ready to run' : 'Waiting for file'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div
              className={`p-3.5 rounded-xl border ${
                file ? 'glass-elevated border-hairline-hover' : 'glass-input'
              }`}
            >
              <p className="font-medium text-ink mb-1">Add resume</p>
              <p className="text-ink-secondary leading-[1.5]">
                {file ? 'Ready for review.' : 'Select your resume document.'}
              </p>
            </div>
            <div
              className={`p-3.5 rounded-xl border ${
                isUploading ? 'border-brand-border bg-brand-soft' : 'glass-input'
              }`}
            >
              <p className="font-medium text-ink mb-1">Candid audit</p>
              <p className="text-ink-secondary leading-[1.5]">Flags weak phrasing and gaps.</p>
            </div>
            <div className="p-3.5 rounded-xl glass-input">
              <p className="font-medium text-ink mb-1">Read findings</p>
              <p className="text-ink-secondary leading-[1.5]">Saved to your History page.</p>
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
              <h3 className="text-xs font-medium text-ink mb-1">Redact personal details</h3>
              <p>Remove phone numbers or home addresses before uploading if you prefer.</p>
            </div>
            <div className="pt-4 border-t border-hairline">
              <h3 className="text-xs font-medium text-ink mb-1">Private history</h3>
              <p>Completed critiques stay linked only to your account.</p>
            </div>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-ink mb-1.5">
            <AlertCircle size={13} strokeWidth={1.75} className="text-warning" />
            Direct feedback mode
          </div>
          <p className="text-[13px] text-ink-secondary leading-[1.6]">
            Feedback focuses on phrasing clarity, missing numbers, and filler responsibilities.
          </p>
        </div>
      </aside>
    </div>
  );

  const renderPendingRequests = () => (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-base font-semibold tracking-[-0.015em] text-ink">In progress</h2>
        <p className="text-[13.5px] text-ink-secondary mt-0.5 leading-[1.6]">
          Your resume reviews currently being prepared.
        </p>
      </div>

      {loadingPending ? (
        <div className="flex flex-col gap-3">
          {[1, 2].map((key) => (
            <div key={key} className="h-20 rounded-2xl glass-surface animate-pulse" />
          ))}
        </div>
      ) : pendingRequests.length === 0 ? (
        <div className="glass-surface rounded-2xl p-12 text-center flex flex-col items-center gap-4">
          <p className="text-sm text-ink-secondary">No reviews running right now.</p>
          <GlassButton variant="secondary" size="sm" onClick={() => setActiveTab('analyze')}>
            Upload a resume
          </GlassButton>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {pendingRequests.map((req) => (
            <div
              key={req.jobId}
              className="glass-surface rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl glass-input flex items-center justify-center shrink-0">
                  <Loader2 className="text-brand animate-spin" size={16} strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-ink truncate">Resume review</h3>
                  <p className="text-xs text-ink-muted mt-0.5 flex items-center gap-1.5">
                    <Clock size={12} strokeWidth={1.6} />
                    Reviewing phrasing and impact...
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center self-start sm:self-center text-xs font-medium text-brand">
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
            Roaster
          </h1>
          <p className="text-sm font-normal text-ink-secondary mt-1 leading-[1.6]">
            Upload a resume to flag weak verbs, vague ownership, and missing metrics.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-[13px] glass-surface self-start md:self-auto">
          <GlassButton
            variant={activeTab === 'analyze' ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => setActiveTab('analyze')}
            icon={AnimatedRoastIcon}
          >
            Analyze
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
            onClick={() => navigate('/roaster-history')}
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
          transition={{ duration: DURATION.ui, ease: EASE_OUT }}
        >
          {activeTab === 'analyze' && renderActiveWorkspace()}
          {activeTab === 'pending' && renderPendingRequests()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}