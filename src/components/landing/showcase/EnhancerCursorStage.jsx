import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Link2, Sparkles } from 'lucide-react';
import ShowcaseCursor from '../../ui/ShowcaseCursor';

const STATUS_LABELS = {
  0: 'Idle',
  1: 'JD-Tailored Mode',
  2: 'Upgrading 1/2',
  3: 'Upgrading 2/2',
  4: 'Synced',
};

const WEAK_BULLETS = [
  {
    id: 'b1',
    label: 'BULLET 01',
    text: 'Built backend APIs for user data.',
    doneAt: 1,
  },
  {
    id: 'b2',
    label: 'BULLET 02',
    text: 'Helped deploy services and fix bugs.',
    doneAt: 2,
  },
];

export default function EnhancerCursorStage({
  enhancerStep,
  upgradedCount,
  clicking,
  prefersReduced,
}) {
  const stageRef = useRef(null);
  const jdTabRef = useRef(null);
  const bullet1Ref = useRef(null);
  const bullet2Ref = useRef(null);

  const [targets, setTargets] = useState({
    enter: { x: 280, y: 240 },
    jdTab: { x: 250, y: 80 },
    bullet1: { x: 180, y: 175 },
    bullet2: { x: 180, y: 255 },
  });

  useLayoutEffect(() => {
    const measure = () => {
      const root = stageRef.current;
      if (!root) return;
      const rootRect = root.getBoundingClientRect();
      const getCenter = (el, fallback, xRatio = 0.56) => {
        if (!el) return fallback;
        const r = el.getBoundingClientRect();
        return {
          x: Math.round(r.left - rootRect.left + r.width * xRatio),
          y: Math.round(r.top - rootRect.top + r.height * 0.52),
        };
      };
      setTargets({
        enter: {
          x: Math.round(rootRect.width * 0.86),
          y: Math.round(rootRect.height * 0.86),
        },
        jdTab: getCenter(jdTabRef.current, { x: 250, y: 80 }, 0.36),
        bullet1: getCenter(bullet1Ref.current, { x: 180, y: 175 }),
        bullet2: getCenter(bullet2Ref.current, { x: 180, y: 255 }),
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
    enhancerStep === 0
      ? targets.enter
      : enhancerStep === 1
        ? targets.jdTab
        : enhancerStep === 2
          ? targets.bullet1
          : targets.bullet2;

  const isJdActive = enhancerStep >= 1;
  const statusText = STATUS_LABELS[enhancerStep] || 'Idle';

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
            Enhancer Workspace
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.04em] shrink-0 transition-colors duration-200 ${
            isJdActive ? 'text-[#3ECF8E]' : 'text-[#8E9994]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isJdActive ? 'bg-[#3ECF8E]' : 'bg-[#5C6963]'
            } ${enhancerStep >= 1 && enhancerStep <= 3 ? 'animate-pulse' : ''}`}
          />
          <span>{statusText}</span>
        </span>
      </div>

      <div className="rounded-lg bg-[#070A09] border border-white/[0.07] p-1 grid grid-cols-2 gap-1 mt-2.5 shrink-0">
        <div
          className={`h-8 rounded-[5px] flex items-center justify-center gap-1.5 font-mono text-[10.5px] border transition-[background-color,border-color,color] duration-200 ${
            !isJdActive
              ? 'bg-[#18201D] border-white/[0.12] text-[#EDEDED]'
              : 'border-transparent text-[#5C6963]'
          }`}
        >
          <Sparkles size={11} strokeWidth={1.65} className="shrink-0" />
          <span className="truncate">Normal Mode</span>
        </div>

        <div
          ref={jdTabRef}
          className={`h-8 rounded-[5px] flex items-center justify-center gap-1.5 font-mono text-[10.5px] border transition-[background-color,border-color,color,box-shadow] duration-200 ${
            isJdActive
              ? 'bg-[#18201D] border-[#3ECF8E]/45 text-[#3ECF8E] shadow-[0_0_16px_-6px_rgba(62,207,142,0.45)]'
              : 'border-transparent text-[#8E9994]'
          }`}
        >
          <Link2 size={11} strokeWidth={1.65} className="shrink-0" />
          <span className="truncate">JD-Tailored</span>
        </div>
      </div>

      <div
        className={`h-7 px-2.5 mt-2 rounded-[5px] border flex items-center justify-between gap-2 font-mono text-[10px] shrink-0 transition-[background-color,border-color,color] duration-200 ${
          isJdActive
            ? 'bg-[#3ECF8E]/[0.07] border-[#3ECF8E]/35 text-[#3ECF8E]'
            : 'bg-[#0A0D0C]/70 border-white/[0.06] text-[#5C6963]'
        }`}
      >
        <span className="truncate">
          {isJdActive
            ? 'JD Linked: Backend SWE · 3 priority keywords'
            : 'General polish & action verbs'}
        </span>
        <span className="shrink-0 text-[9.5px] uppercase tracking-[0.06em] opacity-80">
          {isJdActive ? 'Active' : 'Base'}
        </span>
      </div>

      <div className="flex flex-col gap-2.5 mt-auto pt-2.5 shrink-0">
        {WEAK_BULLETS.map((bullet, idx) => {
          const isUpgraded = upgradedCount >= bullet.doneAt;
          const bulletRef = idx === 0 ? bullet1Ref : bullet2Ref;

          return (
            <div
              key={bullet.id}
              ref={bulletRef}
              className={`rounded-lg border px-3 py-2.5 transition-[background-color,border-color,box-shadow] duration-200 ${
                isUpgraded
                  ? 'bg-[#3ECF8E]/[0.07] border-[#3ECF8E]/50 shadow-[0_0_18px_-8px_rgba(62,207,142,0.45)]'
                  : 'bg-[#0A0D0C] border-white/[0.08]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#5C6963]">
                  {bullet.label}
                </span>

                {isUpgraded ? (
                  <motion.span
                    initial={prefersReduced ? false : { scale: 0.75, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 26 }}
                    className="inline-flex items-center gap-1 px-1.5 py-[2px] rounded-[5px] bg-[#3ECF8E]/12 border border-[#3ECF8E]/35 font-mono text-[9.5px] leading-none text-[#3ECF8E]"
                  >
                    <Check size={10} strokeWidth={2.2} />
                    <span>Enhanced</span>
                  </motion.span>
                ) : (
                  <span className="inline-flex items-center px-1.5 py-[2px] rounded-[5px] bg-white/[0.03] border border-white/[0.08] font-mono text-[9.5px] leading-none text-[#8E9994]">
                    Weak
                  </span>
                )}
              </div>

              <p
                className={`font-sans text-[12.5px] leading-snug transition-colors duration-200 ${
                  isUpgraded ? 'text-[#EDEDED]' : 'text-[#8E9994]'
                }`}
              >
                {bullet.text}
              </p>
            </div>
          );
        })}
      </div>

      <ShowcaseCursor
        x={cursorTarget.x}
        y={cursorTarget.y}
        label={enhancerStep >= 1 && enhancerStep <= 3 ? 'Enhance' : null}
        isClicking={clicking}
        visible={enhancerStep >= 1 && enhancerStep <= 3}
      />
    </div>
  );
}
