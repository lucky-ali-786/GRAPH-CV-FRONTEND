import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ShowcaseCursor from '../../ui/ShowcaseCursor';

const STATUS_LABELS = {
  0: 'Ready',
  1: 'Flagging fluff',
  2: 'Flagging metrics',
  3: 'Flagging skills',
  4: '3 issues found',
};

const ROAST_LINES = [
  {
    id: 'summary',
    section: 'SUMMARY',
    text: '"Hardworking team player passionate about coding"',
    badge: 'FLUFF',
    tone: 'rose',
    flagAt: 1,
  },
  {
    id: 'experience',
    section: 'EXPERIENCE',
    text: '"Responsible for working on frontend pages"',
    badge: 'NO METRIC',
    tone: 'amber',
    flagAt: 2,
  },
  {
    id: 'skills',
    section: 'SKILLS',
    text: '"MS Word, Typing, Good Communication"',
    badge: 'FILLER',
    tone: 'rose',
    flagAt: 3,
  },
];

export default function RoasterCursorStage({
  roastStep,
  flaggedCount,
  clicking,
  prefersReduced,
}) {
  const stageRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const line3Ref = useRef(null);

  const [targets, setTargets] = useState({
    enter: { x: 280, y: 240 },
    line1: { x: 180, y: 120 },
    line2: { x: 180, y: 195 },
    line3: { x: 180, y: 268 },
  });

  useLayoutEffect(() => {
    const measure = () => {
      const root = stageRef.current;
      if (!root) return;
      const rootRect = root.getBoundingClientRect();
      const getCenter = (el, fallback) => {
        if (!el) return fallback;
        const r = el.getBoundingClientRect();
        return {
          x: Math.round(r.left - rootRect.left + r.width * 0.56),
          y: Math.round(r.top - rootRect.top + r.height * 0.54),
        };
      };
      setTargets({
        enter: {
          x: Math.round(rootRect.width * 0.86),
          y: Math.round(rootRect.height * 0.86),
        },
        line1: getCenter(line1Ref.current, { x: 180, y: 120 }),
        line2: getCenter(line2Ref.current, { x: 180, y: 195 }),
        line3: getCenter(line3Ref.current, { x: 180, y: 268 }),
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

  const cursorTarget =
    roastStep === 0
      ? targets.enter
      : roastStep === 1
        ? targets.line1
        : roastStep === 2
          ? targets.line2
          : targets.line3;

  const statusText = STATUS_LABELS[roastStep] || 'Ready';
  const isFlagging = roastStep >= 1;
  const cursorTone = roastStep === 2 ? 'amber' : 'rose';

  return (
    <div
      ref={stageRef}
      className="bg-[#111614] border border-white/[0.08] rounded-xl h-full w-full p-3.5 sm:p-4 relative overflow-hidden shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] flex flex-col justify-between cursor-default select-none"
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.07] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-white/[0.14]" />
            <span className="w-2 h-2 rounded-full bg-white/[0.1]" />
            <span className="w-2 h-2 rounded-full bg-white/[0.08]" />
          </div>
          <span className="font-mono text-[11px] text-[#8E9994] truncate">
            Resume Roast Scan
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.04em] shrink-0 transition-colors duration-200 ${
            isFlagging ? 'text-[#F43F5E]' : 'text-[#8E9994]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isFlagging ? 'bg-[#F43F5E]' : 'bg-[#5C6963]'
            } ${roastStep >= 1 && roastStep <= 3 ? 'animate-pulse' : ''}`}
          />
          <span>{statusText}</span>
        </span>
      </div>

      <div className="bg-[#0A0D0C] border border-white/[0.07] rounded-lg p-3 flex-1 mt-2.5 flex flex-col justify-between gap-2 min-h-0">
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/[0.06] shrink-0">
          <span className="font-sans text-xs font-medium text-[#EDEDED] truncate">
            Alex Rivera · Draft Resume
          </span>
          <span className="font-mono text-[10px] text-[#5C6963] shrink-0">
            6s recruiter skim
          </span>
        </div>

        <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
          {ROAST_LINES.map((line, idx) => {
            const isFlagged = flaggedCount >= line.flagAt;
            const lineRef = idx === 0 ? line1Ref : idx === 1 ? line2Ref : line3Ref;
            const isAmber = line.tone === 'amber';

            return (
              <div
                key={line.id}
                ref={lineRef}
                className={`rounded-md border px-2.5 py-2 flex flex-col justify-center gap-1 transition-[border-color,background-color,box-shadow] duration-200 ${
                  isFlagged
                    ? isAmber
                      ? 'border-[#F59E0B]/55 bg-[#F59E0B]/[0.08] shadow-[0_0_16px_-8px_rgba(245,158,11,0.45)]'
                      : 'border-[#F43F5E]/55 bg-[#F43F5E]/[0.08] shadow-[0_0_16px_-8px_rgba(244,63,94,0.45)]'
                    : 'border-white/[0.06] bg-[#111614]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#5C6963]">
                    {line.section}
                  </span>

                  {isFlagged && (
                    <motion.span
                      initial={prefersReduced ? false : { scale: 0.78, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                      className={`px-1.5 py-[2px] rounded-[5px] border font-mono text-[9px] leading-none shrink-0 ${
                        isAmber
                          ? 'bg-[#F59E0B]/12 border-[#F59E0B]/40 text-[#F59E0B]'
                          : 'bg-[#F43F5E]/12 border-[#F43F5E]/40 text-[#F43F5E]'
                      }`}
                    >
                      {line.badge}
                    </motion.span>
                  )}
                </div>

                <p
                  className={`font-sans text-[11.5px] leading-snug truncate transition-colors duration-200 ${
                    isFlagged ? 'text-[#EDEDED]' : 'text-[#8E9994]'
                  }`}
                >
                  {line.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <ShowcaseCursor
        x={cursorTarget.x}
        y={cursorTarget.y}
        label={roastStep >= 1 && roastStep <= 3 ? 'Roast' : null}
        tone={cursorTone}
        isClicking={clicking}
        visible={roastStep >= 1 && roastStep <= 3}
      />
    </div>
  );
}
