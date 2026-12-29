import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileCode2,
  FileDown,
  Save,
  Check,
  AlertTriangle,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RefreshCw,
  Image as ImageIcon,
  X,
  Play,
  Loader2,
  FileText,
} from 'lucide-react';
import { latexApi, resumesApi } from '../services/api';
import { useJobStream } from '../hooks/useJobStream';
import { useJobQueue } from '../context/JobQueueContext';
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

const PREVIEW_TABS = [
  { value: 'pdf', label: 'PDF Preview' },
  { value: 'image', label: 'Original Resume' },
];

const MOBILE_PANE_TABS = [
  { value: 'editor', label: 'Code Editor' },
  { value: 'preview', label: 'PDF Preview' },
];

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

function normalizeResumeId(resume) {
  return resume?._id || resume?.id || '';
}

function extractCompileDetails(err) {
  if (!err) return 'Compilation failed. Check your LaTeX syntax and try again.';
  const data = err.data;
  if (typeof data?.details === 'string' && data.details.trim()) return data.details.trim();
  if (typeof data?.log === 'string' && data.log.trim()) return data.log.trim();
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => (typeof e === 'string' ? e : e?.message || JSON.stringify(e))).join('\n');
  }
  return err.message || 'Compilation failed. Check your LaTeX syntax and try again.';
}

export default function LatexEditorPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { enqueueJob } = useJobQueue();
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

  const [importJobsByResume, setImportJobsByResume] = useState({});
  const [importingIds, setImportingIds] = useState({});
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const [compiling, setCompiling] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const [compileError, setCompileError] = useState('');
  const [previewTab, setPreviewTab] = useState('pdf');
  const [mobilePane, setMobilePane] = useState('editor');
  const [zoom, setZoom] = useState(1);

  const justSavedTimerRef = useRef(null);
  const pdfUrlRef = useRef('');
  const lastPdfBlobRef = useRef(null);
  const compileRequestRef = useRef(0);
  const selectedResumeIdRef = useRef(selectedResumeId);

  useEffect(() => {
    selectedResumeIdRef.current = selectedResumeId;
  }, [selectedResumeId]);

  const isDirty = hasDocument && code !== savedCode;
  const selectedResume = resumes.find((item) => normalizeResumeId(item) === selectedResumeId) || null;
  const activeImportJobId = selectedResumeId ? importJobsByResume[selectedResumeId] || null : null;

  const replacePdfUrl = useCallback((blob) => {
    if (pdfUrlRef.current) {
      URL.revokeObjectURL(pdfUrlRef.current);
      pdfUrlRef.current = '';
    }
    if (blob) {
      const nextUrl = URL.createObjectURL(blob);
      pdfUrlRef.current = nextUrl;
      lastPdfBlobRef.current = blob;
      setPdfUrl(nextUrl);
    } else {
      lastPdfBlobRef.current = null;
      setPdfUrl('');
    }
  }, []);

  useEffect(() => {
    return () => {
      if (pdfUrlRef.current) {
        URL.revokeObjectURL(pdfUrlRef.current);
        pdfUrlRef.current = '';
      }
      if (justSavedTimerRef.current) clearTimeout(justSavedTimerRef.current);
    };
  }, []);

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
      setCompileError('');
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
    return nextCode;
  }, []);

  const markResumeReady = useCallback((resumeId) => {
    setResumes((prev) =>
      prev.map((item) =>
        normalizeResumeId(item) === resumeId
          ? { ...item, hasLatex: true, latexStatus: 'READY' }
          : item
      )
    );
  }, []);

  const compilePreview = useCallback(
    async (resumeId, sourceCode, { silent = false } = {}) => {
      if (!resumeId || !sourceCode) return null;
      const reqId = ++compileRequestRef.current;
      setCompiling(true);
      setCompileError('');
      try {
        const blob = await latexApi.exportPdf(resumeId, sourceCode);
        if (reqId !== compileRequestRef.current || selectedResumeIdRef.current !== resumeId) {
          return null;
        }
        replacePdfUrl(blob);
        if (!silent) {
          notify('PDF preview updated', 'success');
        }
        return blob;
      } catch (err) {
        if (err?.isAuthExpired) return null;
        if (reqId !== compileRequestRef.current || selectedResumeIdRef.current !== resumeId) {
          return null;
        }
        const details = extractCompileDetails(err);
        setCompileError(details);
        if (!silent) {
          notify('Compilation error', 'error', err.message || 'Check your LaTeX syntax.');
        }
        return null;
      } finally {
        if (reqId === compileRequestRef.current) {
          setCompiling(false);
        }
      }
    },
    [replacePdfUrl, notify]
  );

  const fetchExistingLatex = useCallback(
    async (resumeId) => {
      if (!resumeId) return false;
      setDocLoading(true);
      setCompileError('');
      replacePdfUrl(null);
      try {
        const data = await latexApi.getLatex(resumeId);
        if (data?.latexCode || data?.latex || data?.code) {
          const loadedCode = applyLatexPayload(data);
          markResumeReady(resumeId);
          compilePreview(resumeId, loadedCode, { silent: true });
          return true;
        }
        setHasDocument(false);
        setCode('');
        setSavedCode('');
        return false;
      } catch (err) {
        if (err?.isAuthExpired) return false;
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
    [applyLatexPayload, markResumeReady, replacePdfUrl, compilePreview, notify]
  );

  const importStream = useJobStream(activeImportJobId, {
    onComplete: async (data) => {
      const targetId = selectedResumeIdRef.current;
      setImportJobsByResume((prev) => {
        const next = { ...prev };
        if (targetId) delete next[targetId];
        return next;
      });
      setImportingIds((prev) => {
        const next = { ...prev };
        if (targetId) delete next[targetId];
        return next;
      });
      if (targetId) markResumeReady(targetId);
      if (data?.result?.latexCode || data?.result?.latex) {
        const nextCode = applyLatexPayload(data.result);
        if (targetId && nextCode) {
          compilePreview(targetId, nextCode, { silent: true });
        }
      } else if (targetId) {
        await fetchExistingLatex(targetId);
      }
    },
    onFail: (data) => {
      const targetId = selectedResumeIdRef.current;
      setImportJobsByResume((prev) => {
        const next = { ...prev };
        if (targetId) delete next[targetId];
        return next;
      });
      setImportingIds((prev) => {
        const next = { ...prev };
        if (targetId) delete next[targetId];
        return next;
      });
      notify('LaTeX conversion failed', 'error', data?.error || 'Please try again.');
    },
  });

  useEffect(() => {
    const onJobFinished = (event) => {
      const { job, status, data } = event.detail || {};
      if (job?.type !== 'latex-convert' || !job?.resumeId) return;
      setImportJobsByResume((prev) => {
        if (!prev[job.resumeId]) return prev;
        const next = { ...prev };
        delete next[job.resumeId];
        return next;
      });
      setImportingIds((prev) => {
        if (!prev[job.resumeId]) return prev;
        const next = { ...prev };
        delete next[job.resumeId];
        return next;
      });
      if (status === 'COMPLETED') {
        markResumeReady(job.resumeId);
        if (selectedResumeIdRef.current === job.resumeId) {
          if (data?.result?.latexCode || data?.result?.latex) {
            const loadedCode = applyLatexPayload(data.result);
            if (loadedCode) compilePreview(job.resumeId, loadedCode, { silent: true });
          } else {
            fetchExistingLatex(job.resumeId);
          }
        }
      }
    };
    window.addEventListener('graphcv:job-finished', onJobFinished);
    return () => window.removeEventListener('graphcv:job-finished', onJobFinished);
  }, [markResumeReady, applyLatexPayload, compilePreview, fetchExistingLatex]);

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
        if (queryId && list.some((r) => normalizeResumeId(r) === queryId)) {
          setSelectedResumeId(queryId);
        } else if (list.length > 0 && !selectedResumeId) {
          const def = list.find((r) => r.isDefault) || list[0];
          setSelectedResumeId(normalizeResumeId(def));
        }
      } catch (err) {
        if (active && !err?.isAuthExpired) {
          notify(err.message || 'Failed to load resumes', 'error');
        }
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
    if (!selectedResumeId) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('resumeId', selectedResumeId);
      return next;
    }, { replace: true });
    setShowWarnings(false);
    fetchExistingLatex(selectedResumeId);
  }, [selectedResumeId]);

  const handleImport = async () => {
    if (!selectedResumeId) {
      notify('Select a resume first', 'error');
      return;
    }
    const targetId = selectedResumeId;
    const targetName = selectedResume?.name || 'Resume';
    setImportingIds((prev) => ({ ...prev, [targetId]: true }));
    try {
      const data = await latexApi.importResume(targetId);
      if (data?.latexCode || data?.latex) {
        markResumeReady(targetId);
        setImportingIds((prev) => {
          const next = { ...prev };
          delete next[targetId];
          return next;
        });
        if (selectedResumeIdRef.current === targetId) {
          const loadedCode = applyLatexPayload(data);
          if (loadedCode) compilePreview(targetId, loadedCode, { silent: true });
        }
        notify('Resume ready in LaTeX Studio', 'success');
        return;
      }
      if (data?.jobId) {
        setImportJobsByResume((prev) => ({ ...prev, [targetId]: data.jobId }));
        enqueueJob({
          jobId: data.jobId,
          type: 'latex-convert',
          label: 'LaTeX Import',
          resumeId: targetId,
          resumeName: targetName,
          route: `/latex?resumeId=${encodeURIComponent(targetId)}`,
        });
        notify('LaTeX conversion queued', 'info', `Converting ${targetName} in the background.`);
        return;
      }
      setImportingIds((prev) => {
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
      if (selectedResumeIdRef.current === targetId) {
        await fetchExistingLatex(targetId);
      }
    } catch (err) {
      setImportingIds((prev) => {
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
      if (!err?.isAuthExpired) {
        notify(err.message || 'Import failed', 'error');
      }
    }
  };

  const handleSave = useCallback(
    async ({ recompile = false } = {}) => {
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
        if (recompile) {
          await compilePreview(selectedResumeId, code, { silent: false });
        } else {
          notify('Changes saved', 'success');
        }
      } catch (err) {
        if (!err?.isAuthExpired) {
          notify(err.message || 'Failed to save LaTeX', 'error');
        }
      } finally {
        setSaving(false);
      }
    },
    [selectedResumeId, hasDocument, saving, code, compilePreview, notify]
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        if (hasDocument && selectedResumeId) {
          handleSave({ recompile: true });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave, hasDocument, selectedResumeId]);

  const handleExportPdf = async () => {
    if (!selectedResumeId || !hasDocument) return;
    setExportingPdf(true);
    try {
      const safeName = (selectedResume?.name || 'resume').replace(/[^a-zA-Z0-9-_]+/g, '_');
      let blob = !isDirty && lastPdfBlobRef.current ? lastPdfBlobRef.current : null;
      if (!blob) {
        blob = await compilePreview(selectedResumeId, code, { silent: true });
      }
      if (!blob) return;
      downloadBlob(blob, `${safeName}.pdf`);
      notify('Exported PDF', 'success', `${safeName}.pdf downloaded.`);
    } finally {
      setExportingPdf(false);
    }
  };

  const isResumeReady = (resume) =>
    Boolean(resume?.hasLatex || resume?.latexStatus === 'READY');

  const resumeImageUrl =
    selectedResume?.imageUrl || selectedResume?.url || selectedResume?.previewUrl || '';

  const isConverting = Boolean(activeImportJobId || importingIds[selectedResumeId]);

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-7.5rem)] min-h-[680px]">
      <div className="glass-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 pr-2 border-r border-white/[0.08]">
            <FileCode2 className="w-4 h-4 text-[#3ECF8E]" strokeWidth={1.75} />
            <span className="text-sm font-medium text-[#EDEDED] whitespace-nowrap">LaTeX Studio</span>
          </div>

          <select
            aria-label="Select resume for LaTeX editor"
            value={selectedResumeId}
            onChange={(e) => setSelectedResumeId(e.target.value)}
            disabled={resumesLoading || resumes.length === 0}
            className="h-9 max-w-[240px] rounded-lg bg-[#070A09] border border-white/[0.1] px-3 text-xs text-[#EDEDED] focus:outline-none focus:border-[#3ECF8E]/45"
          >
            {resumes.length === 0 ? (
              <option value="">{resumesLoading ? 'Loading resumes...' : 'No resumes in vault'}</option>
            ) : (
              resumes.map((item) => {
                const id = normalizeResumeId(item);
                const converting = Boolean(importJobsByResume[id] || importingIds[id]);
                const ready = isResumeReady(item);
                return (
                  <option key={id} value={id} className="bg-[#0D1210] text-[#EDEDED]">
                    {item.name || 'Untitled Resume'} — {converting ? 'Converting...' : ready ? 'Ready' : 'Not Imported'}
                  </option>
                );
              })
            )}
          </select>

          {!hasDocument && selectedResume && (
            <button
              type="button"
              onClick={handleImport}
              disabled={isConverting}
              className="h-9 px-3 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isConverting ? 'animate-spin' : ''}`} strokeWidth={1.75} />
              <span>{isConverting ? 'Converting...' : 'Convert to LaTeX'}</span>
            </button>
          )}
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
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Valid</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span className="tabular-nums">{validation.warnings.length}</span>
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
                        <X className="w-3.5 h-3.5" strokeWidth={1.75} />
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
            onClick={() => handleSave({ recompile: false })}
            disabled={!hasDocument || saving}
            className="h-9 px-3 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 disabled:opacity-45 text-xs font-medium text-[#EDEDED] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {justSaved ? (
              <Check className="w-3.5 h-3.5 text-[#3ECF8E]" strokeWidth={2} />
            ) : (
              <Save className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
            <span>{justSaved ? 'Saved' : saving ? 'Saving...' : 'Save Changes'}</span>
            {isDirty && !justSaved && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setPreviewTab('pdf');
              setMobilePane('preview');
              compilePreview(selectedResumeId, code, { silent: false });
            }}
            disabled={!hasDocument || compiling}
            className="h-9 px-3 rounded-lg border border-white/[0.1] bg-[#18201D]/60 hover:bg-[#18201D] hover:border-[#3ECF8E]/30 disabled:opacity-45 text-xs font-medium text-[#EDEDED] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {compiling ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#3ECF8E]" strokeWidth={1.75} />
            ) : (
              <Play className="w-3.5 h-3.5 text-[#3ECF8E]" strokeWidth={1.75} />
            )}
            <span>{compiling ? 'Compiling...' : 'Compile Preview'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={!hasDocument || exportingPdf || compiling}
            className="h-9 px-3.5 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] disabled:opacity-45 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {exportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.9} />
            ) : (
              <FileDown className="w-3.5 h-3.5" strokeWidth={1.9} />
            )}
            <span>{exportingPdf ? 'Exporting...' : 'Export PDF'}</span>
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
              title="Converting Resume to LaTeX"
              status={importStream.status || 'WAITING'}
              nodeProgress={importStream.nodeProgress}
              defaultSteps={LATEX_DEFAULT_NODES}
              elapsedMs={importStream.elapsedMs}
              bannerText="Converting in the background — you can switch to another resume anytime."
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lg:hidden">
        <SegmentedControl
          options={MOBILE_PANE_TABS}
          value={mobilePane}
          onChange={setMobilePane}
          layoutId="latex-mobile-pane"
          size="sm"
          className="w-full justify-between"
        />
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          className={`min-w-0 min-h-[420px] rounded-2xl overflow-hidden border border-white/[0.08] bg-[#070A09] flex-col ${
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {docLoading ? (
            <div className="p-4 h-full">
              <LatexEditorSkeleton />
            </div>
          ) : !hasDocument ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
              <div className="w-11 h-11 rounded-xl bg-[#111614] border border-white/[0.08] flex items-center justify-center mb-4">
                <FileCode2 className="w-5 h-5 text-[#3ECF8E]" strokeWidth={1.75} />
              </div>
              <h2 className="text-base font-medium text-[#EDEDED] tracking-[-0.02em]">
                {resumes.length === 0 ? 'No resumes uploaded yet' : 'Ready to convert to LaTeX'}
              </h2>
              <p className="text-xs text-[#8E9994] max-w-sm mt-1.5 leading-relaxed">
                {resumes.length === 0
                  ? 'Upload a resume image in Profile & Vault first, then convert it into editable LaTeX.'
                  : 'Convert this resume once into editable LaTeX source with side-by-side live PDF preview.'}
              </p>
              {resumes.length === 0 ? (
                <Link
                  to="/profile"
                  className="mt-5 h-9 px-4 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  Open Profile Vault
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleImport}
                  disabled={isConverting}
                  className="mt-5 h-9 px-4 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isConverting ? 'animate-spin' : ''}`} strokeWidth={1.75} />
                  <span>{isConverting ? 'Converting...' : 'Convert Selected Resume'}</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="h-10 px-4 border-b border-white/[0.06] bg-[#0D1210] flex items-center justify-between shrink-0">
                <span className="font-mono text-[11px] text-[#8E9994] truncate">
                  {(selectedResume?.name || 'resume').replace(/\s+/g, '-').toLowerCase()}
                </span>
                <span className="font-mono text-[10px] text-[#5C6963]">
                  Ctrl+S to save &amp; compile
                </span>
              </div>
              <div className="flex-1 min-h-0">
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
                    padding: { top: 14, bottom: 14 },
                    scrollBeyondLastLine: false,
                    smoothScrolling: true,
                    automaticLayout: true,
                  }}
                />
              </div>
            </>
          )}
        </div>

        <aside
          className={`min-w-0 min-h-[420px] rounded-2xl border border-white/[0.08] bg-[#111614] overflow-hidden flex-col ${
            mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="h-12 px-3 border-b border-white/[0.06] flex items-center justify-between gap-2 shrink-0">
            <SegmentedControl
              options={PREVIEW_TABS}
              value={previewTab}
              onChange={setPreviewTab}
              layoutId="latex-preview-tab"
              size="sm"
            />

            {previewTab === 'image' && resumeImageUrl && (
              <div className="flex items-center gap-1">
                <span className="font-mono text-[10.5px] text-[#8E9994] tabular-nums mr-1">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.2).toFixed(2))))}
                  aria-label="Zoom out"
                  className="w-7 h-7 rounded-md border border-white/[0.08] bg-[#070A09] hover:border-[#3ECF8E]/30 text-[#8E9994] hover:text-[#EDEDED] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                  className="w-7 h-7 rounded-md border border-white/[0.08] bg-[#070A09] hover:border-[#3ECF8E]/30 text-[#8E9994] hover:text-[#EDEDED] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.2).toFixed(2))))}
                  aria-label="Zoom in"
                  className="w-7 h-7 rounded-md border border-white/[0.08] bg-[#070A09] hover:border-[#3ECF8E]/30 text-[#8E9994] hover:text-[#EDEDED] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>
            )}
          </div>

          {previewTab === 'pdf' ? (
            <div className="flex-1 min-h-0 flex flex-col bg-[#070A09] p-3 gap-3">
              {compileError && (
                <div className="rounded-xl bg-rose-500/12 border border-rose-500/30 p-3.5 flex flex-col gap-1.5 shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-rose-400">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                      LaTeX Compilation Error
                    </span>
                    <button
                      type="button"
                      onClick={() => setCompileError('')}
                      aria-label="Dismiss error"
                      className="text-rose-300/70 hover:text-rose-300 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                  <pre className="font-mono text-[11px] text-rose-200/90 whitespace-pre-wrap break-words max-h-32 overflow-y-auto leading-relaxed">
                    {compileError}
                  </pre>
                </div>
              )}

              {compiling ? (
                <div className="flex-1 rounded-xl border border-white/[0.06] bg-[#0D1210] p-6 flex flex-col items-center justify-center gap-3">
                  <div className="w-full max-w-sm flex flex-col gap-3">
                    <div className="skeleton-block h-6 w-2/5 rounded-md" />
                    <div className="skeleton-block h-3 w-3/4 rounded-md" />
                    <div className="skeleton-block h-px w-full my-1" />
                    <div className="skeleton-block h-3.5 w-full rounded-md" />
                    <div className="skeleton-block h-3.5 w-5/6 rounded-md" />
                    <div className="skeleton-block h-3.5 w-4/5 rounded-md" />
                    <div className="skeleton-block h-3.5 w-11/12 rounded-md" />
                  </div>
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] text-[#3ECF8E] mt-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
                    <span>Compiling PDF preview...</span>
                  </span>
                </div>
              ) : pdfUrl ? (
                <iframe
                  title="Compiled PDF Preview"
                  src={`${pdfUrl}#toolbar=0&navpanes=0`}
                  className="flex-1 w-full h-full rounded-xl border border-white/[0.08] bg-white"
                />
              ) : (
                <div className="flex-1 rounded-xl border border-white/[0.06] bg-[#0D1210] flex flex-col items-center justify-center text-center p-8 gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#111614] border border-white/[0.08] flex items-center justify-center">
                    <FileText className="w-5 h-5 text-[#5C6963]" strokeWidth={1.75} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium text-[#EDEDED]">
                      {hasDocument ? 'Ready to compile preview' : 'No PDF preview yet'}
                    </p>
                    <p className="text-xs text-[#8E9994] max-w-xs leading-relaxed">
                      {hasDocument
                        ? 'Click Compile Preview or press Ctrl+S to render your live PDF right here.'
                        : 'Convert a resume into LaTeX to preview and export a clean PDF.'}
                    </p>
                  </div>
                  {hasDocument && (
                    <button
                      type="button"
                      onClick={() => compilePreview(selectedResumeId, code, { silent: false })}
                      className="mt-1 h-9 px-4 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" strokeWidth={1.85} />
                      <span>Compile Preview</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-auto p-3 bg-[#070A09]">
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
                  <ImageIcon className="w-6 h-6 text-[#5C6963] mb-2" strokeWidth={1.75} />
                  <p className="text-xs text-[#5C6963]">No original image available for this resume.</p>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
