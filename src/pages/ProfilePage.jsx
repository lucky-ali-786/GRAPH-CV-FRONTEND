import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Pencil,
  Check,
  X,
  Upload,
  Trash2,
  RefreshCw,
  Plus,
  FileImage,
  ScanSearch,
  Sparkles,
  FileCode2,
  Flame,
  Maximize2,
  Loader2,
  AlertCircle,
  LogOut,
} from 'lucide-react';
import { profileApi, resumesApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useJobStream } from '../hooks/useJobStream';
import { useJobQueue } from '../context/JobQueueContext';
import { useToast } from '../components/ui/ToastProvider';
import { ProfileSkeleton } from '../components/ui/Skeleton';
import ResumeProcessingStage from '../components/ui/ResumeProcessingStage';
import SignOutDialog from '../components/ui/SignOutDialog';
import { GridBand, HairlineGrid } from '../components/ui/GridLayout';
import GridButton from '../components/ui/GridButton';
import GridButtonGroup from '../components/ui/GridButtonGroup';
import {
  SKILL_CATEGORIES,
  groupSkillsByCategory,
  getSkillCount,
} from '../lib/formatters';

function ExtractionWatcher({ resumeId, jobId, onComplete, onFail }) {
  const stream = useJobStream(jobId, {
    onComplete: (data) => onComplete && onComplete(resumeId, data),
    onFail: (data) => onFail && onFail(resumeId, data),
  });

  if (stream.status === 'COMPLETED' || stream.status === 'FAILED') return null;

  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10px] text-[#3ECF8E] whitespace-nowrap">
      <Loader2 size={10} className="animate-spin" />
      <span>Processing skills...</span>
    </span>
  );
}

export default function ProfilePage() {
  const { user: authUser, setUser, logout } = useAuth();
  const { enqueueJob } = useJobQueue();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [profileUser, setProfileUser] = useState(authUser);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadName, setUploadName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  const [activeExtractJobs, setActiveExtractJobs] = useState({});
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [lightboxResume, setLightboxResume] = useState(null);

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState(SKILL_CATEGORIES[0]);
  const [addingSkill, setAddingSkill] = useState(false);

  const loadProfile = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setLoadError('');
    try {
      const data = await profileApi.getProfile();
      const fetchedUser = data?.user || data;
      let fetchedResumes = Array.isArray(data?.resumes) ? data.resumes : null;
      if (!fetchedResumes) {
        try {
          const listData = await resumesApi.listResumes();
          fetchedResumes = Array.isArray(listData) ? listData : listData?.resumes || [];
        } catch (listErr) {
          if (listErr?.isAuthExpired) return;
          fetchedResumes = [];
        }
      }
      setProfileUser(fetchedUser);
      setResumes(fetchedResumes);
      setProfileName(fetchedUser?.name || '');
      if (fetchedUser) setUser(fetchedUser);
    } catch (err) {
      if (err?.isAuthExpired) return;
      if (!silent) setLoadError(err.message || 'Failed to load profile.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleExtractionComplete = useCallback(
    async (resumeId) => {
      setActiveExtractJobs((prev) => {
        const next = { ...prev };
        delete next[resumeId];
        return next;
      });
      await loadProfile({ silent: true });
    },
    [loadProfile]
  );

  const handleExtractionFail = useCallback((resumeId) => {
    setActiveExtractJobs((prev) => {
      const next = { ...prev };
      delete next[resumeId];
      return next;
    });
    setResumes((prev) =>
      prev.map((item) =>
        item._id === resumeId ? { ...item, extractionStatus: 'FAILED' } : item
      )
    );
  }, []);

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    if (!profileName.trim()) {
      toast({ title: 'Name is required', tone: 'warning' });
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await profileApi.updateProfile({ name: profileName.trim() });
      const nextUser = updated?.user || updated;
      setProfileUser((prev) => ({ ...(prev || {}), ...nextUser }));
      setUser({ ...(profileUser || {}), ...nextUser });
      setEditingProfile(false);
      toast({ title: 'Profile updated', tone: 'success' });
    } catch (err) {
      if (!err?.isAuthExpired) {
        toast({ title: 'Update failed', description: err.message, tone: 'error' });
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleConfirmSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      setSignOutOpen(false);
      navigate('/', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const handleUploadResume = async (event) => {
    event.preventDefault();
    setUploadError('');
    if (!uploadFile) {
      setUploadError('Choose a JPEG, PNG, or WebP resume image.');
      return;
    }
    const chosenFile = uploadFile;
    const chosenName = uploadName.trim();
    setUploading(true);
    try {
      const res = await resumesApi.uploadResume(chosenFile, chosenName || undefined);
      const created = res?.resume || res;
      const jobId = res?.jobId || created?.extractionJobId;
      if (created?._id) {
        setResumes((prev) => [created, ...prev]);
        if (jobId) {
          setActiveExtractJobs((prev) => ({ ...prev, [created._id]: jobId }));
          enqueueJob({
            jobId,
            type: 'resume-skill-extract',
            label: 'Skill Scan',
            resumeId: created._id,
            resumeName: created.name || chosenName || chosenFile.name,
            route: '/profile',
          });
        }
      } else {
        await loadProfile({ silent: true });
      }
      setUploadFile(null);
      setUploadName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast({
        title: 'Resume queued in Vault',
        description: 'Processing skills in the background. You can upload another resume right away.',
        tone: 'info',
      });
    } catch (err) {
      if (!err?.isAuthExpired) {
        setUploadError(err.message || 'Upload failed.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleRenameResume = async (resumeId) => {
    if (!renameValue.trim()) {
      setRenamingId(null);
      return;
    }
    try {
      const updated = await resumesApi.updateResume(resumeId, { name: renameValue.trim() });
      const nextDoc = updated?.resume || updated;
      setResumes((prev) =>
        prev.map((item) => (item._id === resumeId ? { ...item, ...nextDoc, name: renameValue.trim() } : item))
      );
      setRenamingId(null);
      toast({ title: 'Resume renamed', tone: 'success' });
    } catch (err) {
      if (!err?.isAuthExpired) {
        toast({ title: 'Rename failed', description: err.message, tone: 'error' });
      }
    }
  };

  const handleDeleteResume = async (resumeId) => {
    try {
      await resumesApi.deleteResume(resumeId);
      setResumes((prev) => prev.filter((item) => item._id !== resumeId));
      setConfirmDeleteId(null);
      toast({ title: 'Resume deleted', tone: 'success' });
    } catch (err) {
      if (!err?.isAuthExpired) {
        toast({ title: 'Delete failed', description: err.message, tone: 'error' });
      }
    }
  };

  const handleRetryExtraction = async (resumeId) => {
    const target = resumes.find((item) => item._id === resumeId);
    try {
      const res = await resumesApi.reExtractSkills(resumeId);
      const jobId = res?.jobId;
      setResumes((prev) =>
        prev.map((item) => (item._id === resumeId ? { ...item, extractionStatus: 'EXTRACTING' } : item))
      );
      if (jobId) {
        setActiveExtractJobs((prev) => ({ ...prev, [resumeId]: jobId }));
        enqueueJob({
          jobId,
          type: 'resume-skill-extract',
          label: 'Skill Scan',
          resumeId,
          resumeName: target?.name || 'Resume',
          route: '/profile',
        });
      }
      toast({ title: 'Skill scan queued', tone: 'info' });
    } catch (err) {
      if (!err?.isAuthExpired) {
        toast({ title: 'Retry failed', description: err.message, tone: 'error' });
      }
    }
  };

  const handleAddSkill = async (event) => {
    event.preventDefault();
    if (!newSkillName.trim()) return;
    setAddingSkill(true);
    try {
      const res = await profileApi.addSkill({
        name: newSkillName.trim(),
        category: newSkillCategory,
      });
      const nextSkills = res?.skills || res?.user?.skills;
      if (Array.isArray(nextSkills)) {
        setProfileUser((prev) => ({ ...(prev || {}), skills: nextSkills }));
      } else {
        await loadProfile({ silent: true });
      }
      setNewSkillName('');
      toast({ title: 'Skill added', tone: 'success' });
    } catch (err) {
      if (!err?.isAuthExpired) {
        toast({ title: 'Could not add skill', description: err.message, tone: 'error' });
      }
    } finally {
      setAddingSkill(false);
    }
  };

  const handleDeleteSkill = async (skillName) => {
    const previous = profileUser?.skills || [];
    setProfileUser((prev) => ({
      ...(prev || {}),
      skills: previous.filter((s) => (typeof s === 'string' ? s : s.name) !== skillName),
    }));
    try {
      await profileApi.deleteSkill(skillName);
      toast({ title: `Removed ${skillName}`, tone: 'info' });
    } catch (err) {
      setProfileUser((prev) => ({ ...(prev || {}), skills: previous }));
      if (!err?.isAuthExpired) {
        toast({ title: 'Failed to remove skill', description: err.message, tone: 'error' });
      }
    }
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (loadError) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center flex flex-col items-center gap-3">
        <AlertCircle size={20} strokeWidth={1.75} className="text-[#F43F5E]" />
        <p className="text-sm text-[#EDEDED]">{loadError}</p>
        <GridButton variant="primary" size="sm" onClick={() => loadProfile()}>
          Retry
        </GridButton>
      </div>
    );
  }

  const userSkills = profileUser?.skills || [];
  const groupedSkills = groupSkillsByCategory(userSkills);
  const displayName =
    profileUser?.name || (profileUser?.email ? profileUser.email.split('@')[0] : 'Account');
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col flex-1">
      <GridBand crosshairs className="bg-[#0A0D0C] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-arch-grid mask-radial-fade opacity-65"
        />
        <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 rounded-lg glass-well border border-white/[0.1] flex items-center justify-center font-mono text-base font-semibold text-[#3ECF8E] shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#3ECF8E] block mb-1">
                  Profile &amp; Vault
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#EDEDED] truncate">
                  {displayName}
                </h1>
                {profileUser?.email && (
                  <p className="font-mono text-xs text-[#8E9994] mt-1 truncate">
                    {profileUser.email}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="h-8 px-3 rounded-[4px] glass-well inline-flex items-center font-mono text-xs tabular-nums text-[#8E9994]">
                {resumes.length} {resumes.length === 1 ? 'Resume' : 'Resumes'}
              </span>
              <GridButtonGroup ariaLabel="Account actions">
                <GridButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setEditingProfile((prev) => !prev)}
                  leftIcon={Pencil}
                >
                  {editingProfile ? 'Cancel' : 'Edit Profile'}
                </GridButton>
                <GridButton
                  variant="danger"
                  size="sm"
                  onClick={() => setSignOutOpen(true)}
                  leftIcon={LogOut}
                  leftIconEffect="logout"
                >
                  Sign Out
                </GridButton>
              </GridButtonGroup>
            </div>
          </div>

          <AnimatePresence>
            {editingProfile && (
              <motion.form
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                onSubmit={handleSaveProfile}
                className="pt-4 border-t border-white/[0.07] flex flex-col sm:flex-row gap-3 sm:items-end"
              >
                <div className="flex-1 flex flex-col gap-1">
                  <label
                    htmlFor="profile-name-input"
                    className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]"
                  >
                    Name
                  </label>
                  <input
                    id="profile-name-input"
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="glass-well h-10 rounded-lg px-3 text-sm text-[#EDEDED] focus:border-[#3ECF8E]/40 focus:outline-none"
                  />
                </div>
                <GridButton
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={savingProfile}
                  leftIcon={Check}
                  className="shrink-0"
                >
                  Save Changes
                </GridButton>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </GridBand>

      <GridBand crosshairs>
        <div className="px-4 sm:px-6 lg:px-8 py-5 border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-3 bg-[#0A0D0C]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#EDEDED]">My Resumes</h2>
            <p className="text-xs text-[#8E9994] mt-0.5">
              Upload multiple resumes anytime — skills extract in the background without blocking your workspace.
            </p>
          </div>
          <GridButton
            variant="glass"
            size="sm"
            onClick={() => setUploadOpen((prev) => !prev)}
            leftIcon={Upload}
            leftIconEffect="upload"
            className="h-9 px-4"
          >
            {uploadOpen ? 'Hide Uploader' : 'Upload Resume'}
          </GridButton>
        </div>

        <AnimatePresence>
          {uploadOpen && (
            <motion.form
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleUploadResume}
              className="border-b border-white/[0.07] bg-[#111614]/60 px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-5 flex flex-col gap-1.5">
                  <label className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                    Resume Image (JPEG / PNG / WebP)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      setUploadError('');
                      setUploadFile(e.target.files?.[0] || null);
                    }}
                    className="glass-well h-10 rounded-lg px-3 py-2 text-xs text-[#8E9994] file:mr-3 file:rounded-md file:border-0 file:bg-[#3ECF8E] file:px-2.5 file:py-1 file:text-[11px] file:font-semibold file:text-[#06130E] cursor-pointer"
                  />
                </div>
                <div className="md:col-span-4 flex flex-col gap-1.5">
                  <label className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                    Custom Name
                  </label>
                  <input
                    type="text"
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                    placeholder="resume-1"
                    className="glass-well h-10 rounded-lg px-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/40 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3 flex items-center gap-2">
                  <GridButton
                    type="submit"
                    variant="primary"
                    size="md"
                    loading={uploading}
                    leftIcon={Upload}
                    leftIconEffect="upload"
                    className="flex-1 text-xs"
                  >
                    {uploading ? 'Queuing...' : 'Queue Upload'}
                  </GridButton>
                  <GridButton
                    variant="icon"
                    size="lg"
                    onClick={() => setUploadOpen(false)}
                    aria-label="Close uploader"
                    leftIcon={X}
                    leftIconEffect="close"
                  />
                </div>
              </div>
              {uploadError && (
                <p className="text-xs text-[#F43F5E] flex items-center gap-1.5">
                  <AlertCircle size={13} strokeWidth={1.75} />
                  <span>{uploadError}</span>
                </p>
              )}
            </motion.form>
          )}
        </AnimatePresence>

        {resumes.length === 0 ? (
          <div className="bg-dot-matrix bg-[#070A09] px-4 py-14 text-center flex flex-col items-center gap-3">
            <FileImage size={24} strokeWidth={1.75} className="text-[#5C6963]" />
            <p className="text-sm text-[#EDEDED]">No resumes uploaded yet.</p>
            <p className="text-xs text-[#8E9994] max-w-sm">
              Upload your first resume image to extract skills and unlock ATS evaluation, enhancement, and LaTeX PDF export.
            </p>
          </div>
        ) : (
          <HairlineGrid colsClass="grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {resumes.map((resume) => {
              const id = resume._id;
              const liveJobId = activeExtractJobs[id];
              const extractionStatus = String(resume.extractionStatus || 'READY').toUpperCase();
              const isExtracting = Boolean(liveJobId) || (extractionStatus !== 'READY' && extractionStatus !== 'FAILED');
              const latexReady = String(resume.latexStatus || '').toUpperCase() === 'READY' || Boolean(resume.hasLatex);
              const skillCount = getSkillCount(resume);

              return (
                <div key={id} className="bg-[#0A0D0C] hover:bg-[#111614] p-5 flex flex-col gap-3.5 transition-colors duration-150">
                  <div className="relative h-40 w-full rounded-lg overflow-hidden">
                    {isExtracting ? (
                      <ResumeProcessingStage variant="skill-extract" compact />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setLightboxResume(resume)}
                        className="group relative h-full w-full rounded-xl glass-well overflow-hidden flex items-center justify-center cursor-pointer"
                      >
                        {resume.imageUrl || resume.url ? (
                          <img
                            src={resume.imageUrl || resume.url}
                            alt={resume.name || 'Resume thumbnail'}
                            className="w-full h-full object-contain p-2 transition-transform duration-200 group-hover:scale-[1.02]"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <FileImage size={24} strokeWidth={1.75} className="text-[#5C6963]" />
                        )}
                        <span className="absolute right-2 top-2 h-7 w-7 rounded-lg bg-[#0A0D0C]/85 border border-white/[0.12] flex items-center justify-center text-[#EDEDED] opacity-0 group-hover:opacity-100 transition-opacity">
                          <Maximize2 size={12} strokeWidth={1.75} />
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {renamingId === id ? (
                      <div className="flex-1 flex items-center gap-1.5">
                        <input
                          type="text"
                          autoFocus
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRenameResume(id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          className="glass-well flex-1 h-8 rounded-lg px-2.5 text-xs text-[#EDEDED]"
                        />
                        <GridButton
                          variant="glass"
                          size="sm"
                          onClick={() => handleRenameResume(id)}
                          aria-label="Confirm rename"
                          leftIcon={Check}
                          className="w-8 px-0"
                        />
                      </div>
                    ) : (
                      <>
                        <h3 className="text-sm font-medium text-[#EDEDED] truncate">
                          {resume.name || 'Untitled Resume'}
                        </h3>
                        <div className="flex items-center gap-1 shrink-0 relative">
                          <GridButton
                            variant="icon"
                            size="sm"
                            aria-label="Rename resume"
                            onClick={() => {
                              setRenamingId(id);
                              setRenameValue(resume.name || '');
                            }}
                            leftIcon={Pencil}
                            className="w-7 h-7"
                          />
                          <GridButton
                            variant="icon"
                            size="sm"
                            aria-label="Delete resume"
                            onClick={() => setConfirmDeleteId(confirmDeleteId === id ? null : id)}
                            leftIcon={Trash2}
                            leftIconEffect="wiggle"
                            className="w-7 h-7 hover:text-[#F43F5E] hover:border-[#F43F5E]/45"
                          />

                          {confirmDeleteId === id && (
                            <div className="absolute right-0 top-9 z-20 w-48 glass-elevated rounded-[6px] p-2.5 flex flex-col gap-2">
                              <p className="text-[11.5px] text-[#EDEDED]">Delete this resume?</p>
                              <GridButtonGroup fullWidth ariaLabel="Confirm delete resume">
                                <GridButton
                                  variant="danger"
                                  size="sm"
                                  onClick={() => handleDeleteResume(id)}
                                  className="flex-1 h-7 text-[11px]"
                                >
                                  Delete
                                </GridButton>
                                <GridButton
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="flex-1 h-7 text-[11px]"
                                >
                                  Cancel
                                </GridButton>
                              </GridButtonGroup>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {liveJobId ? (
                      <ExtractionWatcher
                        resumeId={id}
                        jobId={liveJobId}
                        onComplete={handleExtractionComplete}
                        onFail={handleExtractionFail}
                      />
                    ) : extractionStatus === 'FAILED' ? (
                      <GridButton
                        variant="danger"
                        size="sm"
                        onClick={() => handleRetryExtraction(id)}
                        leftIcon={RefreshCw}
                        leftIconEffect="spin"
                        className="h-6 px-2 font-mono text-[10px]"
                      >
                        Retry Extraction
                      </GridButton>
                    ) : extractionStatus === 'READY' ? (
                      <span className="px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10px] text-[#3ECF8E] tabular-nums">
                        Skills Ready · {skillCount}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#F59E0B]/15 border border-[#F59E0B]/30 font-mono text-[10px] text-[#F59E0B]">
                        <Loader2 size={10} className="animate-spin" />
                        <span>Processing skills...</span>
                      </span>
                    )}

                    <span
                      className={`px-2 py-0.5 rounded-md border font-mono text-[10px] ${
                        latexReady
                          ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
                          : 'bg-[#070A09] border-white/[0.08] text-[#8E9994]'
                      }`}
                    >
                      {latexReady ? 'LaTeX Ready' : 'Not Converted'}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-white/[0.06]">
                    <div className="grid grid-cols-2 gap-px bg-white/[0.08] border border-white/[0.08] rounded-[4px] overflow-hidden">
                      <GridButton
                        as={Link}
                        to={`/evaluate?resumeId=${encodeURIComponent(id)}`}
                        variant="cell"
                        size="sm"
                        leftIcon={ScanSearch}
                        className="h-8 justify-center text-[11.5px]"
                      >
                        ATS Score
                      </GridButton>
                      <GridButton
                        as={Link}
                        to={`/enhance?resumeId=${encodeURIComponent(id)}`}
                        variant="cell"
                        size="sm"
                        leftIcon={Sparkles}
                        leftIconEffect="spark"
                        className="h-8 justify-center text-[11.5px]"
                      >
                        Enhance
                      </GridButton>
                      <GridButton
                        as={Link}
                        to={`/latex?resumeId=${encodeURIComponent(id)}`}
                        variant="cell"
                        size="sm"
                        leftIcon={FileCode2}
                        leftIconEffect="file"
                        className="h-8 justify-center text-[11.5px]"
                      >
                        LaTeX Studio
                      </GridButton>
                      <GridButton
                        as={Link}
                        to={`/roast?resumeId=${encodeURIComponent(id)}`}
                        variant="cell"
                        size="sm"
                        leftIcon={Flame}
                        leftIconEffect="spark"
                        className="h-8 justify-center text-[11.5px]"
                      >
                        Roast
                      </GridButton>
                    </div>
                  </div>
                </div>
              );
            })}
          </HairlineGrid>
        )}
      </GridBand>

      <GridBand crosshairs borderBottom={false} className="bg-[#0A0D0C]">
        <div className="px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.07]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#EDEDED]">
              Profile Skills
            </h2>
            <p className="text-xs text-[#8E9994] mt-0.5">
              Populated automatically from resume uploads and reused across ATS scoring and JD enhancement.
            </p>
          </div>

          <form onSubmit={handleAddSkill} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Add skill (e.g. TypeScript)"
              className="glass-well h-9 rounded-lg px-3 text-xs text-[#EDEDED] placeholder:text-[#5C6963] w-44 focus:border-[#3ECF8E]/40 focus:outline-none"
            />
            <select
              value={newSkillCategory}
              onChange={(e) => setNewSkillCategory(e.target.value)}
              aria-label="Skill category"
              className="glass-well h-9 rounded-lg px-2.5 text-xs text-[#EDEDED] bg-[#070A09] focus:border-[#3ECF8E]/40 focus:outline-none"
            >
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <GridButton
              type="submit"
              variant="primary"
              size="sm"
              loading={addingSkill}
              leftIcon={Plus}
              className="h-9 px-3.5"
            >
              Add Skill
            </GridButton>
          </form>
        </div>

        <div className="px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {SKILL_CATEGORIES.map((category) => {
            const list = groupedSkills.get(category) || [];
            if (list.length === 0) return null;
            return (
              <div key={category} className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E9994]">
                    {category}
                  </span>
                  <span className="font-mono text-[10.5px] tabular-nums text-[#5C6963]">
                    {list.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <AnimatePresence>
                    {list.map((skill) => {
                      const name = typeof skill === 'string' ? skill : skill.name;
                      const isExtracted = skill?.source === 'ai-extracted';
                      return (
                        <motion.span
                          key={name}
                          layout
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.16 }}
                          className="group inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[5px] glass-well font-mono text-[11.5px] text-[#EDEDED] hover:border-[#3ECF8E]/30"
                        >
                          <span
                            title={isExtracted ? 'Auto-extracted' : 'Manual'}
                            className={`h-1.5 w-1.5 rounded-full ${
                              isExtracted ? 'bg-[#3ECF8E]' : 'bg-[#5C6963]'
                            }`}
                          />
                          <span>{name}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteSkill(name)}
                            aria-label={`Remove ${name}`}
                            className="text-[#5C6963] hover:text-[#F43F5E] opacity-60 group-hover:opacity-100 cursor-pointer transition-colors"
                          >
                            <X size={11} strokeWidth={2} />
                          </button>
                        </motion.span>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>

        {userSkills.length === 0 && (
          <p className="text-xs text-[#5C6963] px-4 sm:px-6 lg:px-8 pb-6">
            No skills saved yet. Upload a resume above or add skills manually.
          </p>
        )}
      </GridBand>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {lightboxResume && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setLightboxResume(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-[#111614] border border-white/[0.1] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.92)] rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden"
                >
                  <div className="h-12 px-4 border-b border-white/[0.08] flex items-center justify-between bg-[#111614]">
                    <span className="text-sm font-medium text-[#EDEDED] truncate">
                      {lightboxResume.name || 'Resume Preview'}
                    </span>
                    <GridButton
                      variant="icon"
                      size="sm"
                      onClick={() => setLightboxResume(null)}
                      aria-label="Close preview"
                      leftIcon={X}
                      leftIconEffect="close"
                    />
                  </div>
                  <div className="p-4 overflow-y-auto bg-[#070A09] flex items-center justify-center">
                    <img
                      src={lightboxResume.imageUrl || lightboxResume.url}
                      alt={lightboxResume.name || 'Resume full preview'}
                      className="max-h-[74vh] w-auto object-contain rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      <SignOutDialog
        isOpen={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        onConfirm={handleConfirmSignOut}
        isLoading={signingOut}
      />
    </div>
  );
}
