import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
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
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { latexApi, resumesApi } from '../services/api';
import { useJobQueue } from '../context/JobQueueContext';
import { useToast } from '../components/ui/ToastProvider';
import { downloadBlob } from '../lib/formatters';
import SegmentedControl from '../components/ui/SegmentedControl';
import ResumeProcessingStage from '../components/ui/ResumeProcessingStage';
import { LatexEditorSkeleton } from '../components/ui/Skeleton';
import GridButton from '../components/ui/GridButton';
import GridButtonGroup from '../components/ui/GridButtonGroup';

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
  if (typeof data?.errorLog === 'string' && data.errorLog.trim()) return data.errorLog.trim();
  if (typeof data?.data?.errorLog === 'string' && data.data.errorLog.trim()) return data.data.errorLog.trim();
  if (typeof data?.details === 'string' && data.details.trim()) return data.details.trim();
  if (typeof data?.log === 'string' && data.log.trim()) return data.log.trim();
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => (typeof e === 'string' ? e : e?.message || JSON.stringify(e))).join('\n');
  }
  return err.message || 'Compilation failed. Check your LaTeX syntax and try again.';
}

function ReimportConfirmDialog({ isOpen, onClose, onConfirm, isLoading = false }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !isLoading) {
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, isLoading, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            if (!isLoading) onClose();
          }}
          className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reimport-dialog-title"
            aria-describedby="reimport-dialog-desc"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#111614] border border-white/[0.1] rounded-2xl p-6 shadow-2xl max-w-md w-full flex flex-col gap-5"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#3ECF8E]/12 border border-[#3ECF8E]/25 flex items-center justify-center shrink-0">
                <RefreshCw size={19} strokeWidth={1.75} className="text-[#3ECF8E]" />
              </div>
              <div className="flex flex-col gap-1.5 min-w-0">
                <h2
                  id="reimport-dialog-title"
                  className="font-sans text-lg font-semibold tracking-[-0.02em] text-[#EDEDED]"
                >
                  Re-import LaTeX from original resume?
                </h2>
                <p
                  id="reimport-dialog-desc"
                  className="font-sans text-sm leading-relaxed text-[#8E9994]"
                >
                  This will replace the current code in the editor with a freshly generated layout from your uploaded resume image.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-white/[0.06]">
              <GridButton
                variant="secondary"
                size="md"
                disabled={isLoading}
                onClick={onClose}
              >
                Cancel
              </GridButton>
              <GridButton
                variant="primary"
                size="md"
                loading={isLoading}
                onClick={onConfirm}
                leftIcon={RefreshCw}
                leftIconEffect="spin"
              >
                {isLoading ? 'Re-importing...' : 'Re-import'}
              </GridButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default function LatexEditorPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { jobs, enqueueJob } = useJobQueue();
  const { toast } = useToast();
  const notify = useCallback(
    (title, tone = 'info', description = '') => toast({ title, tone, description }),
    [toast]
  );

  const [resumes, setResumes] = useState([]);
  const [resumesLoading, setResumesLoading] = useState(true);
  const [selectedResumeId, setSelectedResumeId] = useState(
    () => searchParams.get('resumeId') || location.state?.resumeId || ''
  );
  const prevRequestedIdRef = useRef(searchParams.get('resumeId') || location.state?.resumeId || '');

  const [code, setCode] = useState('');
  const [savedCode, setSavedCode] = useState('');
  const [hasDocument, setHasDocument] = useState(false);
  const [docLoading, setDocLoading] = useState(false);
  const [validation, setValidation] = useState({ valid: true, warnings: [] });
  const [showWarnings, setShowWarnings] = useState(false);

  const [importJobsByResume, setImportJobsByResume] = useState({});
  const [importingIds, setImportingIds] = useState({});
  const [reimportOpen, setReimportOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const [compiling, setCompiling] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const [compileError, setCompileError] = useState('');
  const [errorExpanded, setErrorExpanded] = useState(true);
  const [previewTab, setPreviewTab] = useState('pdf');
  const [mobilePane, setMobilePane] = useState('editor');
  const [zoom, setZoom] = useState(1);
  const [nowMs, setNowMs] = useState(Date.now());

  const justSavedTimerRef = useRef(null);
  const lastPdfBlobRef = useRef(null);
  const lastCompiledCodeRef = useRef('');
  const compileRequestRef = useRef(0);
  const selectedResumeIdRef = useRef(selectedResumeId);

  useEffect(() => {
    selectedResumeIdRef.current = selectedResumeId;
  }, [selectedResumeId]);

  const isDirty = hasDocument && code !== savedCode;
  const selectedResume = resumes.find((item) => normalizeResumeId(item) === selectedResumeId) || null;
  const activeImportJobId = selectedResumeId ? importJobsByResume[selectedResumeId] || null : null;
  const activeImportJob = activeImportJobId
    ? jobs.find((item) => item.jobId === activeImportJobId) || null
    : null;
  const isConverting = Boolean(activeImportJobId || importingIds[selectedResumeId]);

  useEffect(() => {
    if (!isConverting) return undefined;
    const timer = setInterval(() => setNowMs(Date.now()), 250);
    return () => clearInterval(timer);
  }, [isConverting]);

  useEffect(() => {
    if (!pdfUrl) return undefined;
    return () => {
      URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  useEffect(() => {
    return () => {
      if (justSavedTimerRef.current) clearTimeout(justSavedTimerRef.current);
    };
  }, []);

  const replacePdfUrl = useCallback((blob, compiledCode = '') => {
    if (blob) {
      lastPdfBlobRef.current = blob;
      lastCompiledCodeRef.current = compiledCode;
      setPdfUrl(URL.createObjectURL(blob));
    } else {
      lastPdfBlobRef.current = null;
      lastCompiledCodeRef.current = '';
      setPdfUrl('');
    }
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
      try {
        const blob = await latexApi.exportPdf(resumeId, sourceCode);
        if (reqId !== compileRequestRef.current || selectedResumeIdRef.current !== resumeId) {
          return null;
        }
        replacePdfUrl(blob, sourceCode);
        setCompileError('');
        setErrorExpanded(true);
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
        setErrorExpanded(true);
        if (!silent) {
          notify('Compilation failed', 'error', 'Check your LaTeX syntax.');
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
          const resultCode = data?.result?.latexCode || data?.result?.latex || data?.result?.code;
          if (resultCode) {
            const loadedCode = applyLatexPayload(data.result);
            if (loadedCode) {
              setPreviewTab('pdf');
              compilePreview(job.resumeId, loadedCode, { silent: true });
            }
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
    const requestedId = searchParams.get('resumeId') || location.state?.resumeId || '';
    if (!requestedId || requestedId === prevRequestedIdRef.current) return;
    if (resumes.length === 0) return;
    if (resumes.some((r) => normalizeResumeId(r) === requestedId)) {
      prevRequestedIdRef.current = requestedId;
      setSelectedResumeId(requestedId);
    }
  }, [searchParams, location.state, resumes]);

  useEffect(() => {
    if (!selectedResumeId) return;
    prevRequestedIdRef.current = selectedResumeId;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('resumeId', selectedResumeId);
      return next;
    }, { replace: true });
    setShowWarnings(false);
    fetchExistingLatex(selectedResumeId);
  }, [selectedResumeId]);

  const handleImport = async ({ force = false } = {}) => {
    if (!selectedResumeId) {
      notify('Select a resume first', 'error');
      return;
    }
    const targetId = selectedResumeId;
    const targetName = selectedResume?.name || 'Resume';
    setImportingIds((prev) => ({ ...prev, [targetId]: true }));
    setReimportOpen(false);

    try {
      const data = await latexApi.importResume(targetId, { force });
      if (data?.latexCode || data?.latex || data?.code) {
        markResumeReady(targetId);
        setImportingIds((prev) => {
          const next = { ...prev };
          delete next[targetId];
          return next;
        });
        if (selectedResumeIdRef.current === targetId) {
          const loadedCode = applyLatexPayload(data);
          if (loadedCode) {
            setPreviewTab('pdf');
            compilePreview(targetId, loadedCode, { silent: true });
          }
        }
        notify(
          force ? 'LaTeX re-imported from resume' : 'Resume ready in LaTeX Studio',
          'success'
        );
        return;
      }
      if (data?.jobId) {
        setImportJobsByResume((prev) => ({ ...prev, [targetId]: data.jobId }));
        enqueueJob({
          jobId: data.jobId,
          type: 'latex-convert',
          label: force ? 'LaTeX Re-import' : 'LaTeX Import',
          resumeId: targetId,
          resumeName: targetName,
          route: `/latex?resumeId=${encodeURIComponent(targetId)}`,
        });
        notify(
          force ? 'Re-import queued' : 'LaTeX conversion queued',
          'info',
          `Generating fresh layout for ${targetName}.`
        );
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
          setPreviewTab('pdf');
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
      const isUpToDate =
        Boolean(lastPdfBlobRef.current) &&
        lastCompiledCodeRef.current === code &&
        !compileError;
      let blob = isUpToDate ? lastPdfBlobRef.current : null;
      if (!blob) {
        setPreviewTab('pdf');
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

  const elapsedMs = activeImportJob
    ? Math.max(0, nowMs - (activeImportJob.createdAt || nowMs))
    : 0;

  return (
    <div className="flex flex-col flex-1">
      <div className="border-b border-white/[0.07] bg-[#0A0D0C] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 pr-3 border-r border-white/[0.07]">
            <FileCode2 className="w-4 h-4 text-[#3ECF8E]" strokeWidth={1.75} />
            <span className="font-display text-sm font-semibold text-[#EDEDED] whitespace-nowrap">LaTeX Studio</span>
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

          {selectedResume && hasDocument && (
            <GridButton
              variant="secondary"
              size="sm"
              onClick={() => setReimportOpen(true)}
              loading={isConverting}
              leftIcon={RefreshCw}
              leftIconEffect="spin"
              className="h-9"
            >
              {isConverting ? 'Re-importing...' : 'Re-import'}
            </GridButton>
          )}

          {!hasDocument && selectedResume && (
            <GridButton
              variant="primary"
              size="sm"
              onClick={() => handleImport({ force: false })}
              loading={isConverting}
              leftIcon={RefreshCw}
              leftIconEffect="spin"
              className="h-9"
            >
              {isConverting ? 'Converting...' : 'Convert to LaTeX'}
            </GridButton>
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
                    : 'bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#F59E0B]'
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
                      <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#F59E0B]">
                        Syntax Warnings
                      </span>
                      <GridButton
                        variant="icon"
                        size="sm"
                        onClick={() => setShowWarnings(false)}
                        aria-label="Close warnings"
                        leftIcon={X}
                        leftIconEffect="close"
                        className="w-6 h-6 border-transparent bg-transparent hover:bg-white/[0.06]"
                      />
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

          <GridButtonGroup ariaLabel="LaTeX editor actions">
            <GridButton
              variant="secondary"
              size="sm"
              onClick={() => handleSave({ recompile: false })}
              disabled={!hasDocument}
              loading={saving}
              leftIcon={justSaved ? Check : Save}
              leftIconEffect={justSaved ? 'pop' : 'file'}
              className="h-9"
            >
              <span>{justSaved ? 'Saved' : saving ? 'Saving...' : 'Save'}</span>
              {isDirty && !justSaved && <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />}
            </GridButton>

            <GridButton
              variant="secondary"
              size="sm"
              onClick={() => {
                setPreviewTab('pdf');
                setMobilePane('preview');
                compilePreview(selectedResumeId, code, { silent: false });
              }}
              disabled={!hasDocument}
              loading={compiling}
              leftIcon={Play}
              leftIconEffect="pop"
              className="h-9"
            >
              {compiling ? 'Compiling...' : 'Compile'}
            </GridButton>

            <GridButton
              variant="primary"
              size="sm"
              onClick={handleExportPdf}
              disabled={!hasDocument || compiling}
              loading={exportingPdf}
              leftIcon={FileDown}
              leftIconEffect="download"
              metaSlot="PDF"
              className="h-9"
            >
              {exportingPdf ? 'Exporting...' : 'Export'}
            </GridButton>
          </GridButtonGroup>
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
              title="Generating LaTeX from Resume"
              status={activeImportJob?.status || 'WAITING'}
              nodeProgress={activeImportJob?.nodeProgress || []}
              defaultSteps={LATEX_DEFAULT_NODES}
              elapsedMs={elapsedMs}
              bannerText="Generating in the background — your updated layout and PDF preview will load automatically."
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lg:hidden border-b border-white/[0.07] px-4 py-2 bg-[#0A0D0C]">
        <SegmentedControl
          options={MOBILE_PANE_TABS}
          value={mobilePane}
          onChange={setMobilePane}
          layoutId="latex-mobile-pane"
          size="sm"
          className="w-full justify-between"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07] items-stretch flex-1">
        <div
          className={`min-w-0 h-[calc(100vh-8rem)] min-h-[620px] overflow-hidden bg-[#070A09] flex-col ${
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
                <GridButton as={Link} to="/profile" variant="primary" size="sm" className="mt-5 h-9 px-4">
                  Open Profile Vault
                </GridButton>
              ) : (
                <GridButton
                  variant="primary"
                  size="sm"
                  onClick={() => handleImport({ force: false })}
                  loading={isConverting}
                  leftIcon={RefreshCw}
                  leftIconEffect="spin"
                  className="mt-5 h-9 px-4"
                >
                  {isConverting ? 'Converting...' : 'Convert Selected Resume'}
                </GridButton>
              )}
            </div>
          ) : (
            <>
              <div className="h-12 px-4 border-b border-white/[0.06] bg-[#0D1210] flex items-center justify-between shrink-0">
                <span className="font-mono text-[11px] text-[#EDEDED] truncate">
                  {selectedResume?.name || 'Untitled Resume'}
                </span>
                <span className="font-mono text-[10.5px] text-[#5C6963] whitespace-nowrap">
                  Ctrl+S · Save &amp; Compile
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
                    fontFamily: 'Geist Mono, monospace',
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
          className={`min-w-0 h-[calc(100vh-8rem)] min-h-[620px] bg-[#111614] overflow-hidden flex-col ${
            mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="h-12 px-3 border-b border-white/[0.07] flex items-center justify-between gap-2 shrink-0">
            <SegmentedControl
              options={PREVIEW_TABS}
              value={previewTab}
              onChange={setPreviewTab}
              layoutId="latex-preview-tab"
              size="sm"
            />

            <div className="flex items-center gap-2">
              {previewTab === 'pdf' && compiling && pdfUrl && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#3ECF8E]">
                  <Loader2 className="w-3 h-3 animate-spin" strokeWidth={2} />
                  <span>Updating...</span>
                </span>
              )}

              {previewTab === 'image' && resumeImageUrl && (
                <div className="flex items-center gap-1">
                  <span className="font-mono text-[10.5px] text-[#8E9994] tabular-nums mr-1">
                    {Math.round(zoom * 100)}%
                  </span>
                  <GridButtonGroup ariaLabel="Image zoom controls">
                    <GridButton
                      variant="icon"
                      size="sm"
                      onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.2).toFixed(2))))}
                      aria-label="Zoom out"
                      leftIcon={ZoomOut}
                      className="w-7 h-7"
                    />
                    <GridButton
                      variant="icon"
                      size="sm"
                      onClick={() => setZoom(1)}
                      aria-label="Reset zoom"
                      leftIcon={RotateCcw}
                      leftIconEffect="spin"
                      className="w-7 h-7"
                    />
                    <GridButton
                      variant="icon"
                      size="sm"
                      onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.2).toFixed(2))))}
                      aria-label="Zoom in"
                      leftIcon={ZoomIn}
                      className="w-7 h-7"
                    />
                  </GridButtonGroup>
                </div>
              )}
            </div>
          </div>

          {previewTab === 'pdf' ? (
            <div className="flex-1 min-h-0 flex flex-col bg-[#070A09] p-3 gap-3 overflow-y-auto">
              <AnimatePresence initial={false}>
                {compileError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-xl bg-[#F43F5E]/12 border border-[#F43F5E]/30 p-3 flex flex-col gap-2 shrink-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setErrorExpanded((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#F43F5E] cursor-pointer text-left"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} />
                        <span>Compilation failed — check your LaTeX syntax</span>
                        {errorExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5 text-[#F43F5E]/70" strokeWidth={1.85} />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-[#F43F5E]/70" strokeWidth={1.85} />
                        )}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <GridButton
                          variant="danger"
                          size="sm"
                          loading={compiling}
                          onClick={() => compilePreview(selectedResumeId, code, { silent: false })}
                          leftIcon={RefreshCw}
                          leftIconEffect="spin"
                          className="h-7 px-2.5 text-[11px] font-mono"
                        >
                          Retry Compile
                        </GridButton>
                        <GridButton
                          variant="icon"
                          size="sm"
                          onClick={() => setCompileError('')}
                          aria-label="Dismiss error"
                          leftIcon={X}
                          leftIconEffect="close"
                          className="w-7 h-7 border-[#F43F5E]/25 bg-transparent text-[#F43F5E] hover:bg-[#F43F5E]/12 hover:border-[#F43F5E]/45"
                        />
                      </div>
                    </div>

                    {errorExpanded && (
                      <pre className="font-mono text-xs text-[#F43F5E]/90 bg-[#0A0D0C]/75 border border-[#F43F5E]/20 rounded-lg px-3 py-2.5 whitespace-pre-wrap break-words max-h-36 overflow-y-auto leading-relaxed">
                        {compileError}
                      </pre>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {compiling && !pdfUrl ? (
                <div className="flex-1 rounded-lg border border-white/[0.06] bg-[#0D1210] p-6 flex flex-col items-center justify-center gap-3">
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
                <div className="relative flex-1 min-h-0 w-full">
                  <iframe
                    src={`${pdfUrl}#view=FitH&toolbar=0&navpanes=0&scrollbar=1`}
                    className="w-full h-full rounded-lg bg-white shadow-xl"
                    title="Resume PDF Preview"
                  />
                </div>
              ) : (
                <div className="flex-1 rounded-lg border border-white/[0.06] bg-[#0D1210] flex flex-col items-center justify-center text-center p-8 gap-3">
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
                    <GridButton
                      variant="primary"
                      size="sm"
                      onClick={() => compilePreview(selectedResumeId, code, { silent: false })}
                      leftIcon={Play}
                      leftIconEffect="pop"
                      className="mt-1 h-9 px-4"
                    >
                      Compile Preview
                    </GridButton>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-auto p-3 bg-[#070A09] flex items-center justify-center">
              {resumeImageUrl ? (
                <img
                  src={resumeImageUrl}
                  alt={selectedResume?.name || 'Original resume'}
                  style={zoom === 1 ? undefined : { width: `${Math.round(zoom * 100)}%` }}
                  className={
                    zoom === 1
                      ? 'object-contain max-h-full max-w-full rounded-lg border border-white/[0.08]'
                      : 'max-w-none rounded-lg border border-white/[0.08]'
                  }
                />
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

      <ReimportConfirmDialog
        isOpen={reimportOpen}
        onClose={() => setReimportOpen(false)}
        onConfirm={() => handleImport({ force: true })}
        isLoading={isConverting}
      />
    </div>
  );
}
