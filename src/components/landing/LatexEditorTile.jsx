import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Download, Check } from 'lucide-react';
import { MINI_LATEX_LINES } from '../../data/landingShowcase';
import GlassButton from '../ui/GlassButton';
import { EASE_SILKY, DURATION } from '../../lib/motion';

export default function LatexEditorTile() {
  const [exported, setExported] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handlePreviewExport = () => {
    setExported(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setExported(false);
    }, 2200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: DURATION.reveal, delay: 0.08, ease: EASE_SILKY }}
      className="md:col-span-5 glass-surface-hover rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 overflow-hidden"
    >
      <div className="rounded-xl glass-input overflow-hidden">
        <div className="h-10 px-3.5 border-b border-hairline glass-elevated flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-ink-secondary">Resume Document</span>
          <GlassButton
            variant={exported ? 'secondary' : 'primary'}
            size="xs"
            onClick={handlePreviewExport}
            className="!h-7 !px-2.5 !text-[11px] !rounded-[9px]"
          >
            {exported ? (
              <>
                <Check size={11} strokeWidth={2.2} className="text-success" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Download size={11} strokeWidth={1.8} />
                <span>Export PDF</span>
              </>
            )}
          </GlassButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1.68fr_0.9fr] divide-y sm:divide-y-0 sm:divide-x divide-hairline">
          <div className="p-3.5 bg-[#0A0D13] font-mono text-[10.5px] leading-[19px] overflow-hidden">
            {MINI_LATEX_LINES.map((line) => (
              <div key={line.num} className="flex gap-2 whitespace-pre">
                <span className="text-[#64748B] select-none tabular-nums w-2.5 text-right shrink-0">
                  {line.num}
                </span>
                <span className="text-[#CBD5E1] truncate">{line.text}</span>
              </div>
            ))}
          </div>

          <div className="p-3 flex items-center justify-center bg-canvas/50">
            <div className="w-full max-w-[104px] aspect-[3/4] rounded-[4px] bg-white shadow-[0_6px_18px_rgba(0,0,0,0.2)] p-2.5 flex flex-col gap-1.5">
              <div className="h-1.5 w-12 bg-[#0F172A]/85 rounded-full mx-auto" />
              <div className="h-1 w-16 bg-[#0F172A]/25 rounded-full mx-auto" />
              <div className="h-px bg-[#0F172A]/15 my-0.5" />
              <div className="h-1 w-10 bg-[#0F172A]/65 rounded-full" />
              <div className="h-1 w-full bg-[#0F172A]/22 rounded-full" />
              <div className="h-1 w-5/6 bg-[#0F172A]/22 rounded-full" />
              <div className="h-1 w-4/5 bg-[#0F172A]/22 rounded-full" />
              <div className="mt-1 h-1 w-8 bg-[#0F172A]/65 rounded-full" />
              <div className="h-1 w-full bg-[#0F172A]/18 rounded-full" />
              <div className="h-1 w-3/4 bg-[#0F172A]/18 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-[15.5px] font-medium tracking-[-0.015em] text-ink">
          Built-in LaTeX Resume Editor
        </h3>
        <p className="text-[13.5px] font-normal text-ink-secondary leading-[1.6]">
          Write, preview, and export a clean PDF resume directly inside the browser.
        </p>
      </div>
    </motion.div>
  );
}
