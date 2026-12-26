import React, { useState, useEffect, useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import {
  Loader2,
  Split,
  Eye,
  Code2,
  ShieldAlert,
  Play,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { useTheme } from './theme/PaperThemeTransition';
import GlassButton from './ui/GlassButton';
import { AnimatedExportIcon } from './icons/AnimatedIcons';

const DEFAULT_LATEX = `% Graph CV - Resume Template
\\documentclass[10pt, letterpaper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage{geometry}
\\geometry{a4paper, margin=0.75in}
\\usepackage{hyperref}
\\usepackage{enumitem}

\\begin{document}
\\begin{center}
    {\\Huge \\textbf{Lucky Ali}} \\\\
    \\vspace{2pt}
    \\href{mailto:luckyali@example.com}{luckyali@example.com} | (+91) 123-456-7890 | \\href{https://linkedin.com/in/luckyali}{linkedin.com/in/luckyali}
\\end{center}

\\section*{Summary}
Software Engineer focused on scalable web applications and maintainable user interfaces using React, Node.js, and distributed backend systems.

\\section*{Experience}
\\textbf{Senior Developer} | TechInnovate Solutions \\hfill Jan 2023 -- Present
\\begin{itemize}
    \\item Engineered a microservices architecture that scaled to 2M+ users.
    \\item Refactored legacy UI components into a shared design system with Tailwind CSS.
    \\item Reduced CI build times by 40\\% through pipeline caching and parallel jobs.
\\end{itemize}

\\textbf{Software Engineer} | FutureScope Corp \\hfill June 2021 -- Dec 2022
\\begin{itemize}
    \\item Developed 15+ React features for enterprise customer workflows.
    \\item Implemented real-time data sync protocols reducing latency by 150ms.
\\end{itemize}

\\section*{Education}
\\textbf{Bachelor of Technology in Computer Science} \\hfill 2017 -- 2021 \\\\
Institute of Technology, New Delhi

\\section*{Skills}
\\textbf{Languages:} JavaScript, TypeScript, Python, C++, SQL. \\\\
\\textbf{Frameworks:} React, Next.js, Express, Tailwind CSS. \\\\
\\textbf{Tools:} Git, Docker, Kubernetes, AWS, Google Cloud.

\\end{document}`;

export default function ResumeBuilder() {
  const { theme } = useTheme();
  const [texCode, setTexCode] = useState(DEFAULT_LATEX);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [isCompiling, setIsCompiling] = useState(true);
  const [error, setError] = useState(null);
  const [activePane, setActivePane] = useState('both');

  const workerRef = useRef(null);
  const pdfUrlRef = useRef(null);

  useEffect(() => {
    try {
      const workerUrl = new URL('/latexWorker.js', window.location.origin);
      workerRef.current = new Worker(workerUrl);
    } catch (err) {
      console.error('Worker initialization failed:', err);
      setError('Failed to initialize LaTeX compiler.');
      setIsCompiling(false);
      return;
    }

    workerRef.current.onmessage = (event) => {
      if (event.data.type === 'SUCCESS') {
        if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current);
        const newUrl = URL.createObjectURL(event.data.pdfBlob);
        pdfUrlRef.current = newUrl;
        setPdfUrl(newUrl);
        setIsCompiling(false);
        setError(null);
      } else if (event.data.type === 'ERROR') {
        console.error('Compilation Error:', event.data.message);
        setError(event.data.message);
        setIsCompiling(false);
      }
    };

    workerRef.current.postMessage({ code: texCode });

    return () => {
      if (workerRef.current) workerRef.current.terminate();
      if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current);
    };
  }, []);

  const handleEditorChange = useCallback((value) => {
    setTexCode(value ?? '');
  }, []);

  const handleCompile = () => {
    if (!workerRef.current) return;
    setIsCompiling(true);
    setError(null);
    workerRef.current.postMessage({ code: texCode });
  };

  const downloadPdf = () => {
    if (!pdfUrl) return;
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = 'GraphCV_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100vh-148px)] min-h-[640px]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            LaTeX Editor
          </h1>
          <p className="text-sm font-normal text-ink-secondary mt-1 leading-[1.6]">
            Write your resume, preview the compiled document, and export a clean PDF.
          </p>
        </div>
      </div>

      <div className="flex-1 glass-surface rounded-2xl overflow-hidden flex flex-col min-h-[560px]">
        <div className="min-h-[54px] px-3.5 sm:px-4 py-2 sm:py-0 glass-elevated border-b border-hairline flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-[13px] font-medium text-ink">
              <FileText size={14} strokeWidth={1.6} className="text-ink-muted" />
              <span>Resume Document</span>
            </div>
            <span className="h-3.5 w-px bg-hairline" aria-hidden="true" />
            <div className="inline-flex items-center gap-1.5 text-xs font-medium">
              {isCompiling ? (
                <>
                  <Loader2 size={12} className="animate-spin text-brand" />
                  <span className="text-ink-secondary">Updating preview...</span>
                </>
              ) : error ? (
                <>
                  <ShieldAlert size={12} className="text-danger" />
                  <span className="text-danger">Needs attention</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={12} className="text-success" />
                  <span className="text-ink-secondary">Ready</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Editor layout"
              className="inline-flex items-center p-0.5 h-8 rounded-[11px] glass-input"
            >
              {[
                { id: 'editor', label: 'Editor only', icon: Code2 },
                { id: 'both', label: 'Split view', icon: Split },
                { id: 'preview', label: 'Preview only', icon: Eye },
              ].map((pane) => {
                const Icon = pane.icon;
                const active = activePane === pane.id;
                return (
                  <button
                    key={pane.id}
                    type="button"
                    onClick={() => setActivePane(pane.id)}
                    aria-label={pane.label}
                    aria-pressed={active}
                    className={`inline-flex items-center justify-center w-7 h-6 rounded-[8px] transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'glass-elevated text-ink'
                        : 'text-ink-muted hover:text-ink border border-transparent'
                    }`}
                  >
                    <Icon size={13} strokeWidth={1.6} />
                  </button>
                );
              })}
            </div>

            <GlassButton
              variant="secondary"
              size="xs"
              onClick={handleCompile}
              disabled={isCompiling}
            >
              <Play size={12} strokeWidth={1.8} />
              <span>Compile</span>
            </GlassButton>

            <GlassButton
              variant="primary"
              size="xs"
              onClick={downloadPdf}
              disabled={!pdfUrl || isCompiling}
              icon={AnimatedExportIcon}
            >
              Export PDF
            </GlassButton>
          </div>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
          <div
            className={`flex-1 flex flex-col min-w-0 min-h-[360px] lg:min-h-0 ${
              activePane === 'preview' ? 'hidden' : 'flex'
            } ${activePane === 'both' ? 'border-b lg:border-b-0 lg:border-r border-hairline' : ''} ${
              theme === 'dark' ? 'bg-[#0A0D13]' : 'bg-white'
            }`}
          >
            <div className="flex-1 min-h-0">
              <Editor
                height="100%"
                defaultLanguage="latex"
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                value={texCode}
                onChange={handleEditorChange}
                options={{
                  wordWrap: 'on',
                  minimap: { enabled: false },
                  fontSize: 13,
                  fontFamily: "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
                  padding: { top: 16, bottom: 16 },
                  lineNumbers: 'on',
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </div>
          </div>

          <div
            className={`flex-1 flex flex-col relative min-w-0 min-h-[360px] lg:min-h-0 bg-canvas/40 ${
              activePane === 'editor' ? 'hidden' : 'flex'
            }`}
          >
            {isCompiling && (
              <div className="absolute inset-0 glass-elevated z-10 flex flex-col items-center justify-center gap-3 p-6">
                <Loader2 size={20} className="text-brand animate-spin" />
                <p className="text-xs font-medium text-ink-secondary">Preparing your PDF preview...</p>
              </div>
            )}

            {error && !isCompiling && (
              <div className="absolute inset-0 glass-elevated z-10 flex flex-col items-center justify-center p-8 text-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-danger-soft border border-danger/25 flex items-center justify-center">
                  <ShieldAlert size={18} strokeWidth={1.6} className="text-danger" />
                </div>
                <div className="flex flex-col gap-2 max-w-md">
                  <h2 className="text-sm font-medium text-ink">Unable to build preview</h2>
                  <p className="text-xs text-ink-secondary leading-relaxed p-3 rounded-xl glass-input">
                    {error}
                  </p>
                </div>
                <GlassButton variant="secondary" size="sm" onClick={handleCompile}>
                  Try again
                </GlassButton>
              </div>
            )}

            {pdfUrl ? (
              <iframe
                src={pdfUrl + '#toolbar=0&navpanes=0'}
                className="w-full h-full border-none bg-white"
                title="Graph CV PDF Preview"
              />
            ) : (
              !isCompiling &&
              !error && (
                <div className="flex-1 flex flex-col items-center justify-center p-10 text-center gap-1.5">
                  <p className="text-sm font-medium text-ink">No preview yet</p>
                  <p className="text-xs text-ink-muted max-w-xs">
                    Select Compile to render your resume preview.
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
