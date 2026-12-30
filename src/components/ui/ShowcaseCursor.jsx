import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const TONE_STYLES = {
  emerald: {
    ripple: 'border-[#3ECF8E]/80',
    badge: 'border-[#3ECF8E]/55 text-[#3ECF8E]',
    dot: 'bg-[#3ECF8E]',
  },
  rose: {
    ripple: 'border-[#F43F5E]/80',
    badge: 'border-[#F43F5E]/55 text-[#F43F5E]',
    dot: 'bg-[#F43F5E]',
  },
  amber: {
    ripple: 'border-[#F59E0B]/80',
    badge: 'border-[#F59E0B]/55 text-[#F59E0B]',
    dot: 'bg-[#F59E0B]',
  },
};

export default function ShowcaseCursor({
  x = 0,
  y = 0,
  label = null,
  isClicking = false,
  visible = true,
  tone = 'emerald',
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const [rippleKey, setRippleKey] = useState(0);
  const prevClickingRef = useRef(false);
  const palette = TONE_STYLES[tone] || TONE_STYLES.emerald;

  useEffect(() => {
    if (isClicking && !prevClickingRef.current) {
      setRippleKey((prev) => prev + 1);
    }
    prevClickingRef.current = isClicking;
  }, [isClicking]);

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{
        x,
        y,
        opacity: visible ? 1 : 0,
      }}
      transition={{
        x: { type: 'spring', stiffness: 210, damping: 26, mass: 0.75 },
        y: { type: 'spring', stiffness: 210, damping: 26, mass: 0.75 },
        opacity: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
      }}
      className={`pointer-events-none absolute left-0 top-0 z-30 ${className}`}
    >
      <AnimatePresence>
        {rippleKey > 0 && (
          <motion.span
            key={rippleKey}
            initial={{ scale: 0.2, opacity: 0.85 }}
            animate={{ scale: 1.8, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full border ${palette.ripple}`}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={false}
        animate={{
          scale: isClicking ? 0.84 : 1,
          rotate: isClicking ? -5 : 0,
        }}
        transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
        className="relative origin-top-left"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          className="-translate-x-[1px] -translate-y-[1px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.7)]"
        >
          <path
            d="M1 1L16.2 8.2L9.4 10.4L6.8 17.4L1 1Z"
            fill="#EDEDED"
            stroke="#070A09"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>

      <AnimatePresence>
        {label && (
          <motion.span
            key={label}
            initial={{ opacity: 0, scale: 0.94, y: -2 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -2 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute left-0 top-0 translate-x-[15px] translate-y-[15px] flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border bg-[#0D1311]/95 px-1.5 py-[2px] font-mono text-[10px] font-medium tracking-[0.04em] shadow-[0_6px_18px_rgba(0,0,0,0.65)] backdrop-blur-sm ${palette.badge}`}
          >
            <span className={`h-1 w-1 rounded-full shrink-0 ${palette.dot}`} />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
