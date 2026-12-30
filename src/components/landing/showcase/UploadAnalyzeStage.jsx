import React, { useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  FileUp,
  Loader2,
  Sparkles,
} from 'lucide-react';
import AnimatedIcon from '../../ui/AnimatedIcon';
import ShowcaseCursor from '../../ui/ShowcaseCursor';

const PHASE_BADGES = {
  0: { label: 'Ready', active: false },
  1: { label: 'Uploading...', active: true },
  2: { label: 'Uploading...', active: true },
  3: { label: 'Analyzing', active: true },
  4: { label: 'Complete', active: true },
};

export default function UploadAnalyzeStage({ phase, isClicking = false, prefersReduced }) {
  const stageRef = useRef(null);
  const resumeRef = useRef(null);
  const jdRef = useRef(null);
  const btnRef = useRef(null);

  const [targets, setTargets] = useState({
    resume: { x: 96, y: 86 },
    jd: { x: 268, y: 86 },
    btn: { x: 196, y: 206 },
    idle: { x: 180, y: 128 },
  });

  useLayoutEffect(() => {
    const measure = () => {
      const root = stageRef.current;
      if (!root) return;
      const rootRect = root.getBoundingClientRect();
      const getPt = (el, fx, fy, fallback) => {
        if (!el) return fallback;
        const r = el.getBoundingClientRect();
        return {
          x: Math.round(r.left - rootRect.left + r.width * fx),
          y: Math.round(r.top - rootRect.top + r.height * fy),
        };
      };
      setTargets({
        resume: getPt(resumeRef.current, 0.52, 0.34, { x: 96, y: 66 }),
        jd: getPt(jdRef.current, 0.52, 0.34, { x: 268, y: 66 }),
        btn: getPt(btnRef.current, 0.78, 0.58, { x: 256, y: 206 }),
        idle: {
          x: Math.round(rootRect.width * 0.48),
          y: Math.round(rootRect.height * 0.44),
        },
      });
    };

    measure();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (observer && stageRef.current) {
      observer.observe(stageRef.current);
    }
    window.addEventListener('resize', measure);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const hasResume = phase >= 1;
  const hasJd = phase >= 2;
  const isAnalyzing = phase === 3;
  const isComplete = phase === 4;
  const badge = PHASE_BADGES[phase] || PHASE_BADGES[0];

  const cursorTarget =
    phase === 0
      ? targets.idle
      : phase === 1
        ? targets.resume
        : phase === 2
          ? targets.jd
          : targets.btn;

  const cursorTag =
    phase === 1
      ? 'Resume.pdf'
      : phase === 2
        ? 'JD.png'
        : phase === 3
          ? 'Analyze'
          : null;

  return (
    <div className="bg-[#111614] border border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] rounded-xl h-full w-full p-4 relative overflow-hidden flex flex-col justify-between cursor-default select-none">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.07] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-white/[0.14]" />
            <span className="w-2 h-2 rounded-full bg-white/[0.1]" />
            <span className="w-2 h-2 rounded-full bg-white/[0.08]" />
          </div>
          <span className="font-mono text-[11px] text-[#8E9994] truncate">
            Resume &amp; JD Upload
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.04em] shrink-0 transition-colors duration-200 ${
            badge.active ? 'text-[#3ECF8E]' : 'text-[#8E9994]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              badge.active ? 'bg-[#3ECF8E]' : 'bg-[#5C6963]'
            } ${isAnalyzing || phase === 1 || phase === 2 ? 'animate-pulse' : ''}`}
          />
          <span>{badge.label}</span>
        </span>
      </div>

      <div ref={stageRef} className="relative flex-1 flex flex-col justify-between gap-3 py-3 min-h-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
          <div
            ref={resumeRef}
            className={`relative rounded-xl border p-3.5 h-[142px] flex flex-col items-center justify-center text-center transition-colors duration-250 overflow-hidden ${
              hasResume
                ? 'border-solid border-[#3ECF8E]/45 bg-[#0A0D0C]'
                : 'border-dashed border-white/[0.12] bg-[#0A0D0C]/60'
            }`}
          >
            {hasResume && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 w-4.5 h-4.5 rounded-full bg-[#3ECF8E]/15 border border-[#3ECF8E]/45 text-[#3ECF8E] flex items-center justify-center"
              >
                <Check size={10} strokeWidth={2.4} />
              </span>
            )}

            <AnimatePresence mode="wait" initial={false}>
              {!hasResume ? (
                <motion.div
                  key="resume-idle"
                  initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col items-center gap-2 min-w-0 w-full"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#111614] border border-white/[0.08] text-[#8E9994] flex items-center justify-center">
                    <AnimatedIcon icon={FileUp} effect="upload" size={16} strokeWidth={1.65} />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0 w-full">
                    <span className="font-sans text-xs font-medium text-[#EDEDED]">
                      Drop Resume
                    </span>
                    <span className="font-mono text-[10px] text-[#5C6963]">
                      PDF or Image
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="resume-loaded"
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center gap-2 min-w-0 w-full"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#3ECF8E]/12 border border-[#3ECF8E]/40 text-[#3ECF8E] flex items-center justify-center">
                    <FileCheck2 size={16} strokeWidth={1.65} />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0 w-full px-1">
                    <span className="font-sans text-[11.5px] font-medium text-[#EDEDED] truncate">
                      Alex_Rivera_Resume.pdf
                    </span>
                    <span className="font-mono text-[9.5px] text-[#3ECF8E] tabular-nums">
                      Parsed · 1 page · 148 KB
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div
            ref={jdRef}
            className={`relative rounded-xl border p-3.5 h-[142px] flex flex-col items-center justify-center text-center transition-colors duration-250 overflow-hidden ${
              hasJd
                ? 'border-solid border-[#3ECF8E]/45 bg-[#0A0D0C]'
                : 'border-dashed border-white/[0.12] bg-[#0A0D0C]/60'
            }`}
          >
            {hasJd && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 w-4.5 h-4.5 rounded-full bg-[#3ECF8E]/15 border border-[#3ECF8E]/45 text-[#3ECF8E] flex items-center justify-center"
              >
                <Check size={10} strokeWidth={2.4} />
              </span>
            )}

            <AnimatePresence mode="wait" initial={false}>
              {!hasJd ? (
                <motion.div
                  key="jd-idle"
                  initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col items-center gap-2 min-w-0 w-full"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#111614] border border-white/[0.08] text-[#8E9994] flex items-center justify-center">
                    <AnimatedIcon
                      icon={ClipboardList}
                      effect="pop"
                      size={16}
                      strokeWidth={1.65}
                    />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0 w-full">
                    <span className="font-sans text-xs font-medium text-[#EDEDED]">
                      Drop Job Description
                    </span>
                    <span className="font-mono text-[10px] text-[#5C6963]">
                      Screenshot or Text
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="jd-loaded"
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center gap-2 min-w-0 w-full"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#3ECF8E]/12 border border-[#3ECF8E]/40 text-[#3ECF8E] flex items-center justify-center">
                    <CheckCircle2 size={16} strokeWidth={1.65} />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0 w-full px-1">
                    <span className="font-sans text-[11.5px] font-medium text-[#EDEDED] truncate">
                      Backend_SWE_JD.png
                    </span>
                    <span className="font-mono text-[9.5px] text-[#3ECF8E] tabular-nums">
                      Backend SWE · 10 skills
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <motion.div
          ref={btnRef}
          initial={false}
          animate={{ scale: isAnalyzing && !prefersReduced ? [1, 0.96, 1] : 1 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={`relative h-10 rounded-lg font-medium text-xs flex items-center justify-center gap-2 overflow-hidden border transition-colors duration-250 shrink-0 ${
            !hasJd
              ? 'bg-[#070A09] border-white/[0.08] text-[#5C6963]'
              : isComplete
                ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/40 text-[#3ECF8E]'
                : 'bg-[#3ECF8E] border-[#3ECF8E] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)] text-[#06130E] font-semibold'
          }`}
        >
          {isAnalyzing && !prefersReduced && (
            <motion.span
              aria-hidden="true"
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 1.2, ease: 'easeInOut', repeat: Infinity }}
              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
          )}

          {isAnalyzing ? (
            <>
              <Loader2 size={14} strokeWidth={1.85} className="animate-spin relative z-10" />
              <span className="relative z-10">Analyzing skill match...</span>
            </>
          ) : isComplete ? (
            <>
              <Check size={14} strokeWidth={2.2} />
              <span>Analysis Complete</span>
            </>
          ) : (
            <>
              <Sparkles size={13} strokeWidth={1.8} />
              <span>Analyze Resume vs JD</span>
            </>
          )}
        </motion.div>

        <ShowcaseCursor
          x={cursorTarget.x}
          y={cursorTarget.y}
          label={cursorTag}
          isClicking={isClicking}
          visible={phase !== 4}
          className="hidden sm:block"
        />
      </div>

      {isAnalyzing && !prefersReduced && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#3ECF8E] origin-left"
        />
      )}
    </div>
  );
}
