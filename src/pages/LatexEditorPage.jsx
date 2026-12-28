import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileCode2,
  Download,
  FileDown,
  Save,
  Check,
  AlertTriangle,
  CheckCircle2,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  RefreshCw,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { latexApi, resumesApi, profileApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useJobStream } from '../hooks/useJobStream';
import { useToast } from '../components/ui/ToastProvider';
import { downloadBlob } from '../lib/formatters';
import SegmentedControl from '../components/ui/SegmentedControl';
import ResumeProcessingStage from '../components/ui/ResumeProcessingStage';
import { LatexEditorSkeleton } from '../components/ui/Skeleton';

const LATEX_DEFAULT_NODES = [
  'Reading Resume',
  'Mapping Sections',
  'Formatting LaTeX',
  'Checking Document',
];

const INSPECTOR_TABS = [
  { value: 'skills', label: 'Skills Patcher' },
  { value: 'image', label: 'Original Resume' },
];

const PENDING_STORAGE_KEY = 'graphcv_pending_latex_skills';

function registerLatexLanguage(monaco) {
  if (!monaco) return;
  const languages = monaco.languages.getLanguages();
  if (!languages.some((lang) => lang.id === 'latex')) {
    monaco.languages.register({ id: 'latex' });
    monaco.languages.setMonarchTokensProvider('latex', {
      tokenizer: {
        root: [
          [/%.*$/, 'comment'],
          [/\\(?:documentclass|usepackage|begin|end|section\*?|subsection\*?|subsubsection\*?)\b/, 'keyword'],
          [/\\(?:resumeItem|resumeSubheading|resumeProjectHeading|resumeSubItem|resumeItemListStart|resumeItemListEnd|resumeSubHeadingListStart|resumeSubHeadingListEnd)\b/, 'type.identifier'],
          [/\\(?:textbf|textit|emph|href|underline|small|large|Large|huge|vspace|hspace|hfill|item|color)\b/, 'tag'],
          [/\\[a-zA-Z@]+/, 'identifier'],
          [/[{}[\]]/, 'delimiter.bracket'],
          [/\$[^$]*\$/, 'string'],
          [/[0-9]+(\.[0-9]+)?(pt|em|ex|cm|mm|in)?/, 'number'],
        ],
      },
    });
  }

  monaco.editor.defineTheme('obsidian-glass', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '5C6963', fontStyle: 'italic' },
      { token: 'keyword', foreground: '3ECF8E', fontStyle: 'bold' },
      { token: 'type.identifier', foreground: '3ECF8E' },
      { token: 'tag', foreground: '3ECF8E' },
      { token: 'identifier', foreground: '8E9994' },
      { token: 'delimiter.bracket', foreground: 'A7F3D0' },
      { token: 'string', foreground: 'A7F3D0' },
      { token: 'number', foreground: 'EDEDED' },
    ],
    colors: {
      'editor.background': '#070A09',
      'editor.foreground': '#EDEDED',
      'editorLineNumber.foreground': '#4C5953',
      'editorLineNumber.activeForeground': '#3ECF8E',
      'editor.lineHighlightBackground': '#111614',
      'editor.selectionBackground': '#18201D',
      'editorCursor.foreground': '#3ECF8E',
      'editorBracketMatch.background': '#18201D',
      'editorBracketMatch.border': '#3ECF8E',
    },
  });
}

function readPendingSkillsFromStorage() {
  try {
    const raw = sessionStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed) return null;
    if (Array.isArray(parsed)) return { resumeId: null, skills: parsed };
    if (Array.isArray(parsed.skills)) return parsed;
    return null;
  } catch {
    return null;
  }
}

function normalizeResumeId(resume) {
  return resume?._id || resume?.id || '';
}

function normalizeSkillItem(skill) {
  if (!skill) return null;
  if (typeof skill === 'string') return { name: skill, category: 'Other' };
  if (!skill.name) return null;
  return { name: skill.name, category: skill.category || 'Other' };
}

export default function LatexEditorPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const notify = useCallback(
    (title, tone = 'info', description = '') => toast({ title, tone, description }),
    [toast]
  );

  const [resumes, setResumes] = useState([]);
  const [resumesLoading, setResumesLoading] = useState(true);
  const [selectedResumeId, setSelectedResumeId] = useState(() => searchParams.get('resumeId') || '');

  const [code, setCode] = useState('');
  const [savedCode, setSavedCode] = useState('');
  const [hasDocument, setHasDocument] = useState(false);
  const [docLoading, setDocLoading] = useState(false);
  const [validation, setValidation] = useState({ valid: true, warnings: [] });
  const [showWarnings, setShowWarnings] = useState(false);

  const [importJobId, setImportJobId] = useState(null);
  const [importing, setImporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [exportingTex, setExportingTex] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState('skills');
  const [zoom, setZoom] = useState(1);

  const [profileSkills, setProfileSkills] = useState([]);
  const [checkedSkills, setCheckedSkills] = useState([]);
  const [manualSkill, setManualSkill] = useState('');
  const [pendingSkills, setPendingSkills] = useState([]);
  const [patching, setPatching] = useState(false);

  const justSavedTimerRef = useRef(null);
  const autoAppliedRef = useRef(false);

  const isDirty = hasDocument && code !== savedCode;

  const selectedResume = resumes.find((item) => normalizeResumeId(item) === selectedResumeId) || null;

  const applyLatexPayload = useCallback((payload) => {
    const nextCode =
      payload?.latexCode ??
      payload?.latex ??
      payload?.code ??
      payload?.result?.latexCode ??
      payload?.result?.latex ??
      '';
    if (typeof nextCode === 'string' && nextCode.length > 0) {
      setCode(nextCode);
      setSavedCode(nextCode);
      setHasDocument(true);
    }
    const nextValidation = payload?.validation || payload?.result?.validation;
    if (nextValidation) {
      setValidation({
        valid: Boolean(nextValidation.valid !== false && (!nextValidation.warnings || nextValidation.warnings.length === 0)),
        warnings: Array.isArray(nextValidation.warnings) ? nextValidation.warnings : [],
      });
    } else if (typeof nextCode === 'string' && nextCode.length > 0) {
      setValidation({ valid: true, warnings: [] });
    }
  }, []);

  const markResumeCached = useCallback((resumeId) => {
    setResumes((prev) =>
      prev.map((item) =>
        normalizeResumeId(item) === resumeId
          ? { ...item, hasLatex: true, latexCached: true }
          : item
      )
    );
  }, []);

  const fetchExistingLatex = useCallback(
    async (resumeId) => {
      if (!resumeId) return false;
      setDocLoading(true);
      try {
        const data = await latexApi.getLatex(resumeId);
        if (data?.latexCode || data?.latex || data?.code) {
          applyLatexPayload(data);
          markResumeCached(resumeId);
          return true;
        }
        setHasDocument(false);
        setCode('');
        setSavedCode('');
        return false;
      } catch (err) {
        if (err.status !== 404) {
          notify(err.message || 'Could not load LaTeX document', 'error');
        }
        setHasDocument(false);
        setCode('');
        setSavedCode('');
        return false;
      } finally {
        setDocLoading(false);
      }
    },
    [applyLatexPayload, markResumeCached, notify]
  );

  const importStream = useJobStream(importJobId, {
    onComplete: async (data) => {
      setImporting(false);
      setImportJobId(null);
      if (data?.result?.latexCode || data?.result?.latex) {
        applyLatexPayload(data.result);
        if (selectedResumeId) markResumeCached(selectedResumeId);
      } else if (selectedResumeId) {
        await fetchExistingLatex(selectedResumeId);
      }
      notify('Resume converted to LaTeX', 'success');
    },
    onFail: (data) => {
      setImporting(false);
      setImportJobId(null);
      notify(data?.error || 'LaTeX conversion failed', 'error');
    },
  });

  useEffect(() => {
    let active = true;
    const loadResumes = async () => {
      setResumesLoading(true);
      try {
        const data = await resumesApi.listResumes();
        const list = Array.isArray(data) ? data : data?.resumes || [];
        if (!active) return;
        setResumes(list);
        const queryId = searchParams.get('resumeId') || location.state?.resumeId;
        const stored = readPendingSkillsFromStorage();
        const preferredId = queryId || stored?.resumeId;
        if (preferredId && list.some((r) => normalizeResumeId(r) === preferredId)) {
          setSelectedResumeId(preferredId);
        } else if (list.length > 0 && !selectedResumeId) {
          const def = list.find((r) => r.isDefault) || list[0];
          setSelectedResumeId(normalizeResumeId(def));
        }
      } catch (err) {
        if (active) notify(err.message || 'Failed to load resumes', 'error');
      } finally {
        if (active) setResumesLoading(false);
      }
    };
    loadResumes();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadSkills = async () => {
      try {
        const profile = await profileApi.getProfile();
        const raw = profile?.skills || profile?.user?.skills || user?.skills || [];
        if (active) {
          setProfileSkills(raw.map(normalizeSkillItem).filter(Boolean));
        }
      } catch {
        if (active && Array.isArray(user?.skills)) {
          setProfileSkills(user.skills.map(normalizeSkillItem).filter(Boolean));
        }
      }
    };
    loadSkills();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (autoAppliedRef.current) return;
    const stateSkills = Array.isArray(location.state?.pendingSkills)
      ? location.state.pendingSkills
      : null;
    const stored = readPendingSkillsFromStorage();
    const incoming = stateSkills || stored?.skills || [];
    if (incoming.length > 0) {
      const normalized = incoming.map(normalizeSkillItem).filter(Boolean);
      setPendingSkills(normalized);
      setCheckedSkills((prev) => {
        const merged = new Set(prev);
        normalized.forEach((s) => merged.add(s.name));
        return Array.from(merged);
      });
      setInspectorOpen(true);
      setInspectorTab('skills');
      autoAppliedRef.current = true;
    }
  }, [location.state]);

  useEffect(() => {
    if (!selectedResumeId) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('resumeId', selectedResumeId);
      return next;
    }, { replace: true });
    setShowWarnings(false);
    fetchExistingLatex(selectedResumeId);
  }, [selectedResumeId]);

  useEffect(() => {
    return () => {
      if (justSavedTimerRef.current) clearTimeout(justSavedTimerRef.current);
    };
  }, []);

  const handleImport = async () => {
    if (!selectedResumeId) {
      notify('Select a resume first', 'error');
      return;
    }
    setImporting(true);
    try {
      const data = await latexApi.importResume(selectedResumeId);
      if (data?.cached && (data?.latexCode || data?.latex)) {
        applyLatexPayload(data);
        markResumeCached(selectedResumeId);
        setImporting(false);
        notify('Resume loaded in studio', 'success');
        return;
      }
      if (data?.latexCode || data?.latex) {
        applyLatexPayload(data);
        markResumeCached(selectedResumeId);
        setImporting(false);
        notify('LaTeX imported and ready', 'success');
        return;
      }
      if (data?.jobId) {
        setImportJobId(data.jobId);
        return;
      }
      setImporting(false);
      await fetchExistingLatex(selectedResumeId);
    } catch (err) {
      setImporting(false);
      notify(err.message || 'Import failed', 'error');
    }
  };

  const handleSave = useCallback(async () => {
    if (!selectedResumeId || !hasDocument || saving) return;
    setSaving(true);
    try {
      const data = await latexApi.saveLatex(selectedResumeId, code);
      setSavedCode(code);
      if (data?.validation) {
        setValidation({
          valid: Boolean(data.validation.valid !== false && (!data.validation.warnings || data.validation.warnings.length === 0)),
          warnings: Array.isArray(data.validation.warnings) ? data.validation.warnings : [],
        });
      }
      setJustSaved(true);
      if (justSavedTimerRef.current) clearTimeout(justSavedTimerRef.current);
      justSavedTimerRef.current = setTimeout(() => setJustSaved(false), 1800);
      notify('LaTeX saved', 'success');
    } catch (err) {
      notify(err.message || 'Failed to save LaTeX', 'error');
    } finally {
      setSaving(false);
    }
  }, [selectedResumeId, hasDocument, saving, code, notify]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        if (hasDocument && selectedResumeId) {
          handleSave();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave, hasDocument, selectedResumeId]);

  const handleExportTex = async () => {
    if (!selectedResumeId || !hasDocument) return;
    setExportingTex(true);
    try {
      if (isDirty) {
        await latexApi.saveLatex(selectedResumeId, code);
        setSavedCode(code);
      }
      const blob = await latexApi.exportTex(selectedResumeId);
      const safeName = (selectedResume?.name || 'resume').replace(/[^a-zA-Z0-9-_]+/g, '_');
      downloadBlob(blob, `${safeName}.tex`);
      notify('Exported .tex source', 'success');
    } catch (err) {
      notify(err.message || 'Failed to export .tex', 'error');
    } finally {
      setExportingTex(false);
    }
  };

  const handleExportPdf = async () => {
    if (!selectedResumeId || !hasDocument) return;
    setExportingPdf(true);
    try {
      const blob = await latexApi.exportPdf(selectedResumeId, code);
      const safeName = (selectedResume?.name || 'resume').replace(/[^a-zA-Z0-9-_]+/g, '_');
      downloadBlob(blob, `${safeName}.pdf`);
      notify('Exported compiled PDF', 'success');
    } catch (err) {
      if (err.status === 502) {
        notify('PDF compiler unavailable. Export .tex and compile in Overleaf.', 'error');
      } else {
        notify(err.message || 'Failed to compile PDF', 'error');
      }
    } finally {
      setExportingPdf(false);
    }
  };

  const clearPendingBanner = () => {
    setPendingSkills([]);
    try {
      sessionStorage.removeItem(PENDING_STORAGE_KEY);
    } catch {
      void 0;
    }
  };

  const handleApplySkills = async (overrideNames) => {
    if (!selectedResumeId) {
      notify('Select a resume first', 'error');
      return;
    }
    if (!hasDocument) {
      notify('Import this resume to LaTeX before patching skills', 'error');
      return;
    }
    const targetNames = Array.isArray(overrideNames) ? overrideNames : checkedSkills;
    const unique = Array.from(new Set(targetNames.map((s) => String(s).trim()).filter(Boolean)));
    if (unique.length === 0) {
      notify('Select at least one skill to patch', 'error');
      return;
    }

    setPatching(true);
    try {
      const data = await latexApi.applySkills(selectedResumeId, {
        skillsToAdd: unique,
        skillsToRemove: [],
      });
      if (data?.latexCode || data?.latex) {
        applyLatexPayload(data);
      } else {
        await fetchExistingLatex(selectedResumeId);
      }
      const modeLabel = data?.mode === 'ai' || data?.usedAi ? 'Updated via AI patch' : `Added ${unique.length} ${unique.length === 1 ? 'skill' : 'skills'}`;
      notify(modeLabel, 'success');
      if (Array.isArray(overrideNames)) {
        clearPendingBanner();
      }
    } catch (err) {
      notify(err.message || 'Failed to patch skills into LaTeX', 'error');
    } finally {
      setPatching(false);
    }
  };

  const handleAddManualSkill = (event) => {
    event.preventDefault();
    const cleaned = manualSkill.trim();
    if (!cleaned) return;
    if (!profileSkills.some((s) => s.name.toLowerCase() === cleaned.toLowerCase())) {
      setProfileSkills((prev) => [{ name: cleaned, category: 'Manual' }, ...prev]);
    }
    setCheckedSkills((prev) => (prev.includes(cleaned) ? prev : [...prev, cleaned]));
    setManualSkill('');
  };

  const toggleSkill = (name) => {
    setCheckedSkills((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const isResumeCached = (resume) =>
    Boolean(resume?.hasLatex || resume?.latexCached || resume?.latexStatus === 'READY');

  const resumeImageUrl =
    selectedResume?.imageUrl || selectedResume?.url || selectedResume?.previewUrl || '';

  const isConverting = importStream.isRunning || (importing && Boolean(importJobId));

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-7.5rem)] min-h-[640px]">
      <div className="glass-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 pr-2 border-r border-white/[0.08]">
            <FileCode2 className="w-4 h-4 text-[#3ECF8E]" strokeWidth={1.65} />
            <span className="text-sm font-medium text-[#EDEDED] whitespace-nowrap">LaTeX Studio</span>
          </div>

          <select
            aria-label="Select resume for LaTeX editor"
            value={selectedResumeId}
            onChange={(e) => setSelectedResumeId(e.target.value)}
            disabled={resumesLoading || resumes.length === 0}
            className="h-9 max-w-[260px] rounded-lg bg-[#070A09] border border-white/[0.1] px-3 text-xs text-[#EDEDED] focus:outline-none focus:border-[#3ECF8E]/45"
          >
            {resumes.length === 0 ? (
              <option value="">{resumesLoading ? 'Loading resumes...' : 'No resumes in vault'}</option>
            ) : (
              resumes.map((item) => {
                const id = normalizeResumeId(item);
                const cached = isResumeCached(item);
                return (
                  <option key={id} value={id} className="bg-[#0D1210] text-[#EDEDED]">
                    {item.name || 'Untitled Resume'} — {cached ? 'Ready to Edit' : '1-Time Import'}
                  </option>
                );
              })
            )}
          </select>

          {selectedResume && (
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-md border font-mono text-[10.5px] ${
                isResumeCached(selectedResume) || hasDocument
                  ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
                  : 'bg-white/[0.04] border-white/[0.08] text-[#8E9994]'
              }`}
            >
              {isResumeCached(selectedResume) || hasDocument ? 'Ready to Edit' : '1-Time Import'}
            </span>
          )}

          <button
            type="button"
            onClick={handleImport}
            disabled={!selectedResumeId || importing || importStream.isRunning}
            className="h-9 px-3 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#34B27B] disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${importing || importStream.isRunning ? 'animate-spin' : ''}`} strokeWidth={1.65} />
            Import
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasDocument && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowWarnings((prev) => !prev)}
                className={`h-9 px-2.5 rounded-lg border font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  validation.warnings.length === 0
                    ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
                    : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                }`}
              >
                {validation.warnings.length === 0 ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.65} />
                    LaTeX Valid
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.65} />
                    <span className="tabular-nums">{validation.warnings.length}</span> Warnings
                  </>
                )}
              </button>

              <AnimatePresence>
                {showWarnings && validation.warnings.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-72 glass-elevated rounded-xl p-3 z-40"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[10.5px] uppercase tracking-wider text-amber-400">
                        Syntax Warnings
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowWarnings(false)}
                        className="text-[#5C6963] hover:text-[#EDEDED] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.65} />
                      </button>
                    </div>
                    <ul className="space-y-1.5 max-h-48 overflow-y-auto">
                      {validation.warnings.map((warn, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-[#EDEDED] bg-[#070A09] border border-white/[0.06] rounded-lg px-2.5 py-1.5 font-mono"
                        >
                          {typeof warn === 'string' ? warn : warn.message || JSON.stringify(warn)}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={!hasDocument || saving}
            className="h-9 px-3 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 disabled:opacity-45 text-xs font-medium text-[#EDEDED] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {justSaved ? (
              <Check className="w-3.5 h-3.5 text-[#3ECF8E]" strokeWidth={1.65} />
            ) : (
              <Save className="w-3.5 h-3.5" strokeWidth={1.65} />
            )}
            <span>{justSaved ? 'Saved' : saving ? 'Saving' : 'Save'}</span>
            {isDirty && !justSaved && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
          </button>

          <button
            type="button"
            onClick={handleExportTex}
            disabled={!hasDocument || exportingTex}
            className="h-9 px-3 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 disabled:opacity-45 text-xs font-medium text-[#EDEDED] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.65} />
            {exportingTex ? 'Exporting' : 'Export .tex'}
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={!hasDocument || exportingPdf}
            className="h-9 px-3 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 disabled:opacity-45 text-xs font-medium text-[#EDEDED] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" strokeWidth={1.65} />
            {exportingPdf ? 'Compiling' : 'Export PDF'}
          </button>

          <button
            type="button"
            onClick={() => setInspectorOpen((prev) => !prev)}
            title={inspectorOpen ? 'Hide inspector' : 'Show inspector'}
            className="h-9 w-9 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 text-[#8E9994] hover:text-[#EDEDED] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            {inspectorOpen ? (
              <PanelRightClose className="w-4 h-4" strokeWidth={1.65} />
            ) : (
              <PanelRightOpen className="w-4 h-4" strokeWidth={1.65} />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isConverting && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <ResumeProcessingStage
              variant="latex-convert"
              title="One-Time LaTeX Import"
              status={importStream.status || 'WAITING'}
              nodeProgress={importStream.nodeProgress}
              defaultSteps={LATEX_DEFAULT_NODES}
              elapsedMs={importStream.elapsedMs}
              bannerText="Converting your resume into editable LaTeX — once done, it stays saved in studio."
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-4">
        <div
          className={`flex-1 min-w-0 min-h-[420px] rounded-2xl overflow-hidden border border-white/[0.08] bg-[#070A09] flex flex-col ${
            inspectorOpen ? 'lg:w-[65%]' : 'w-full'
          }`}
        >
          {docLoading || importStream.isRunning ? (
            <div className="p-4 h-full">
              <LatexEditorSkeleton />
            </div>
          ) : !hasDocument ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
              <div className="w-11 h-11 rounded-xl bg-[#111614] border border-white/[0.08] flex items-center justify-center mb-4">
                <FileCode2 className="w-5 h-5 text-[#3ECF8E]" strokeWidth={1.65} />
              </div>
              <h2 className="text-base font-medium text-[#EDEDED] tracking-[-0.02em]">
                {resumes.length === 0 ? 'No resumes uploaded yet' : 'Ready to import LaTeX'}
              </h2>
              <p className="text-xs text-[#8E9994] max-w-sm mt-1.5 leading-relaxed">
                {resumes.length === 0
                  ? 'Upload a resume image in your Profile vault first, then import it once into LaTeX.'
                  : 'Click Import in the toolbar to convert this resume into editable LaTeX. Once imported, it stays ready to edit anytime.'}
              </p>
              {resumes.length === 0 ? (
                <Link
                  to="/profile"
                  className="mt-5 h-9 px-4 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#34B27B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  Open Profile Vault
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleImport}
                  disabled={importing}
                  className="mt-5 h-9 px-4 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#34B27B] disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${importing ? 'animate-spin' : ''}`} strokeWidth={1.65} />
                  Import Selected Resume
                </button>
              )}
            </div>
          ) : (
            <Editor
              height="100%"
              language="latex"
              theme="obsidian-glass"
              value={code}
              beforeMount={registerLatexLanguage}
              onChange={(value) => setCode(value ?? '')}
              options={{
                fontFamily: '"Geist Mono", ui-monospace, SFMono-Regular, monospace',
                fontSize: 13,
                lineHeight: 22,
                minimap: { enabled: false },
                wordWrap: 'on',
                matchBrackets: 'always',
                padding: { top: 16, bottom: 16 },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                automaticLayout: true,
              }}
            />
          )}
        </div>

        <AnimatePresence initial={false}>
          {inspectorOpen && (
            <motion.aside
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="lg:w-[35%] lg:min-w-[320px] lg:max-w-[440px] glass-card rounded-2xl flex flex-col min-h-[360px] overflow-hidden"
            >
              <div className="p-3 border-b border-white/[0.06]">
                <SegmentedControl
                  options={INSPECTOR_TABS}
                  value={inspectorTab}
                  onChange={setInspectorTab}
                  layoutId="latex-inspector-tab"
                  size="sm"
                  className="w-full justify-between"
                />
              </div>

              {inspectorTab === 'skills' ? (
                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
                  {pendingSkills.length > 0 && (
                    <div className="rounded-xl border border-[#3ECF8E]/30 bg-[#3ECF8E]/10 p-3.5 flex flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#3ECF8E]">
                            Pending From Enhancer
                          </span>
                          <p className="text-xs text-[#EDEDED] mt-0.5">
                            <span className="font-mono tabular-nums">{pendingSkills.length}</span> marked{' '}
                            {pendingSkills.length === 1 ? 'skill' : 'skills'} ready to patch.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={clearPendingBanner}
                          className="text-[#8E9994] hover:text-[#EDEDED] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" strokeWidth={1.65} />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {pendingSkills.map((item) => (
                          <span
                            key={item.name}
                            className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-[#070A09] border border-[#3ECF8E]/30 text-[#A7F3D0]"
                          >
                            {item.name}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleApplySkills(pendingSkills.map((s) => s.name))}
                        disabled={patching || !hasDocument}
                        className="h-9 px-3 rounded-lg bg-[#3ECF8E] hover:bg-[#34B27B] text-[#06130E] disabled:opacity-50 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {patching ? 'Patching LaTeX...' : 'Apply Marked Skills to LaTeX'}
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleAddManualSkill} className="flex gap-2">
                    <input
                      type="text"
                      value={manualSkill}
                      onChange={(e) => setManualSkill(e.target.value)}
                      placeholder="Add manual skill (e.g. TypeScript)"
                      className="flex-1 h-9 rounded-lg bg-[#070A09] border border-white/[0.1] px-3 text-xs text-[#EDEDED] placeholder:text-[#5C6963] focus:outline-none focus:border-[#3ECF8E]/45"
                    />
                    <button
                      type="submit"
                      className="h-9 px-3 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 text-xs font-medium text-[#EDEDED] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.65} />
                      Add
                    </button>
                  </form>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                        Profile Skills
                      </span>
                      <span className="font-mono text-[10.5px] text-[#8E9994] tabular-nums">
                        {checkedSkills.length} selected
                      </span>
                    </div>

                    {profileSkills.length === 0 ? (
                      <div className="glass-well rounded-xl p-4 text-center text-xs text-[#5C6963]">
                        No profile skills yet. Add one above or extract from your Profile vault.
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {profileSkills.map((skill) => {
                          const active = checkedSkills.includes(skill.name);
                          return (
                            <button
                              key={skill.name}
                              type="button"
                              onClick={() => toggleSkill(skill.name)}
                              className={`px-2.5 py-1.5 rounded-lg border text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#3ECF8E] text-[#06130E] border-[#3ECF8E] font-semibold'
                                  : 'bg-[#070A09] border-white/[0.08] text-[#8E9994] hover:border-[#3ECF8E]/30 hover:text-[#EDEDED]'
                              }`}
                            >
                              {active && <Check className="w-3 h-3" strokeWidth={2.2} />}
                              <span>{skill.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="mt-auto pt-3 border-t border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => handleApplySkills()}
                      disabled={patching || !hasDocument || checkedSkills.length === 0}
                      className="w-full h-10 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#34B27B] disabled:opacity-45 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" strokeWidth={1.65} />
                      {patching
                        ? 'Patching...'
                        : `Patch Selected Skills (${checkedSkills.length})`}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="px-3 py-2 border-b border-white/[0.06] flex items-center justify-between">
                    <span className="font-mono text-[10.5px] text-[#8E9994] tabular-nums">
                      {Math.round(zoom * 100)}%
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.2).toFixed(2))))}
                        className="w-7 h-7 rounded-md border border-white/[0.08] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 text-[#8E9994] hover:text-[#EDEDED] inline-flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Zoom out"
                      >
                        <ZoomOut className="w-3.5 h-3.5" strokeWidth={1.65} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoom(1)}
                        className="w-7 h-7 rounded-md border border-white/[0.08] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 text-[#8E9994] hover:text-[#EDEDED] inline-flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Reset zoom"
                      >
                        <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.65} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.2).toFixed(2))))}
                        className="w-7 h-7 rounded-md border border-white/[0.08] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 text-[#8E9994] hover:text-[#EDEDED] inline-flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Zoom in"
                      >
                        <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.65} />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-auto p-3 glass-well">
                    {resumeImageUrl ? (
                      <div className="flex justify-center">
                        <img
                          src={resumeImageUrl}
                          alt={selectedResume?.name || 'Original resume'}
                          style={{ width: `${Math.round(zoom * 100)}%` }}
                          className="max-w-none rounded-lg border border-white/[0.08]"
                        />
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center p-6">
                        <ImageIcon className="w-6 h-6 text-[#5C6963] mb-2" strokeWidth={1.65} />
                        <p className="text-xs text-[#5C6963]">No preview image available for this resume.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
