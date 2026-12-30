import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, FileText } from 'lucide-react';
import ShowcaseCursor from '../../ui/ShowcaseCursor';

const STATUS_LABELS = {
  0: 'Idle',
  1: 'Matching TypeScript',
  2: 'Matching Python',
  3: 'Matching Go',
  4: 'Synced',
};

const SKILL_GRID = [
  { id: 'TypeScript', targetStep: 1 },
  { id: 'React.js', targetStep: 0 },
  { id: 'Node.js', targetStep: 0 },
  { id: 'Python', targetStep: 2 },
  { id: 'Go', targetStep: 3 },
  { id: 'Docker', targetStep: 0 },
];

export default function OpenSourceCursorStage({
  ossStep,
  matchedCount,
  clicking,
  prefersReduced,
}) {
  const stageRef = useRef(null);
  const tsRef = useRef(null);
  const pyRef = useRef(null);
  const goRef = useRef(null);
  const statusRef = useRef(null);

  const [targets, setTargets] = useState({
    enter: { x: 260, y: 210 },
    ts: { x: 90, y: 92 },
    py: { x: 260, y: 142 },
    go: { x: 90, y: 192 },
    done: { x: 260, y: 242 },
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
          y: Math.round(r.top - rootRect.top + r.height * 0.52),
        };
      };
      setTargets({
        enter: {
          x: Math.round(rootRect.width * 0.86),
          y: Math.round(rootRect.height * 0.86),
        },
        ts: getCenter(tsRef.current, { x: 90, y: 92 }),
        py: getCenter(pyRef.current, { x: 260, y: 142 }),
        go: getCenter(goRef.current, { x: 90, y: 192 }),
        done: getCenter(statusRef.current, { x: 260, y: 242 }),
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
    ossStep === 0
      ? targets.enter
      : ossStep === 1
        ? targets.ts
        : ossStep === 2
          ? targets.py
          : ossStep === 3
            ? targets.go
            : targets.done;

  const statusText = STATUS_LABELS[ossStep] || 'Idle';
  const isActiveStatus = ossStep >= 1;

  return (
    <div
      ref={stageRef}
      className="bg-[#111614] border border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] rounded-xl h-full w-full p-4 relative overflow-hidden flex flex-col justify-between cursor-default select-none"
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.07] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-white/[0.14]" />
            <span className="w-2 h-2 rounded-full bg-white/[0.1]" />
            <span className="w-2 h-2 rounded-full bg-white/[0.08]" />
          </div>
          <span className="font-mono text-[11px] text-[#8E9994] truncate">
            Extracted Resume Stack
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.04em] shrink-0 transition-colors duration-200 ${
            isActiveStatus ? 'text-[#3ECF8E]' : 'text-[#8E9994]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isActiveStatus ? 'bg-[#3ECF8E]' : 'bg-[#5C6963]'
            } ${ossStep >= 1 && ossStep <= 3 ? 'animate-pulse' : ''}`}
          />
          <span>{statusText}</span>
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileText size={13} strokeWidth={1.65} className="text-[#3ECF8E] shrink-0" />
          <span className="font-sans text-xs font-medium text-[#EDEDED] truncate">
            Alex_Rivera_Resume.pdf
          </span>
        </div>
        <span className="font-mono text-[10px] text-[#5C6963] shrink-0">
          6 skills detected
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 relative my-auto py-2">
        {SKILL_GRID.map((skill) => {
          const isTarget = skill.targetStep > 0;
          const isMatched = isTarget && matchedCount >= skill.targetStep;
          const chipRef =
            skill.id === 'TypeScript'
              ? tsRef
              : skill.id === 'Python'
                ? pyRef
                : skill.id === 'Go'
                  ? goRef
                  : undefined;

          return (
            <div
              key={skill.id}
              ref={chipRef}
              className={`h-10 rounded-lg px-3 font-mono text-xs flex items-center justify-between border transition-[border-color,background-color,box-shadow,color] duration-200 ${
                isMatched
                  ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/60 text-[#3ECF8E] shadow-[0_0_18px_-6px_rgba(62,207,142,0.45)]'
                  : 'bg-[#0A0D0C] border-white/[0.08] text-[#8E9994]'
              }`}
            >
              <span className="truncate">{skill.id}</span>
              {isMatched && (
                <motion.span
                  initial={prefersReduced ? false : { scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                  className="inline-flex items-center justify-center shrink-0"
                >
                  <Check size={12} strokeWidth={2.4} />
                </motion.span>
              )}
            </div>
          );
        })}
      </div>

      <div
        ref={statusRef}
        className="pt-2.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-mono text-[10px] text-[#5C6963] shrink-0"
      >
        <span className="truncate">
          Filters: Unassigned · Active &lt;30d · 100+ stars
        </span>
        <span
          className={`tabular-nums shrink-0 transition-colors duration-200 ${
            matchedCount === 3 ? 'text-[#3ECF8E] font-medium' : 'text-[#8E9994]'
          }`}
        >
          {matchedCount} / 3 queued
        </span>
      </div>

      <ShowcaseCursor
        x={cursorTarget.x}
        y={cursorTarget.y}
        label={ossStep >= 1 && ossStep <= 3 ? 'Match' : null}
        isClicking={clicking}
        visible={ossStep !== 0 && ossStep !== 4}
      />
    </div>
  );
}
