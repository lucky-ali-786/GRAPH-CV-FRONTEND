import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EASE_SILKY, DURATION } from '../../lib/motion';

const EASE_SHEET = EASE_SILKY;

const SHEET_PERIMETER =
  'M 9.5 4 H 21.5 L 28.5 11 V 28.5 C 28.5 30.4 26.9 32 25 32 H 9.5 C 7.6 32 6 30.4 6 28.5 V 7.5 C 6 5.6 7.6 4 9.5 4 Z';

const CORNER_FOLD = 'M 21.5 4 V 10 C 21.5 10.6 22 11 22.5 11 H 28.5';

const INPUT_NODES = [
  { id: 'n1', cx: 12.2, cy: 13.5, edge: 'M 13.9 14.3 L 21.2 20.6' },
  { id: 'n2', cx: 12.2, cy: 19.5, edge: 'M 14.0 19.8 L 21.0 21.6' },
  { id: 'n3', cx: 12.2, cy: 25.5, edge: 'M 13.9 24.9 L 21.2 22.6' },
];

const JUDGE_NODE = { cx: 22.8, cy: 22.0, r: 2.8 };

export default function GraphCvLogo({
  size = 28,
  showWordmark = true,
  wordmarkClassName = '',
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion();
  const [hoverRun, setHoverRun] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 1200);
    return () => clearTimeout(id);
  }, []);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (mounted) setHoverRun((prev) => prev + 1);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  return (
    <span
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`inline-flex items-center gap-2.5 select-none shrink-0 ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0 overflow-visible"
      >
        <path d={SHEET_PERIMETER} fill="var(--bg-card)" />

        <motion.path
          d={SHEET_PERIMETER}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-ink-secondary"
          initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.38, ease: EASE_SHEET }}
        />

        <motion.path
          d={CORNER_FOLD}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-ink-secondary"
          style={{ transformOrigin: '25px 7.5px' }}
          initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.72 }}
          animate={{
            opacity: 1,
            scale: isHovered && !shouldReduceMotion ? 0.9 : 1,
            x: isHovered && !shouldReduceMotion ? -0.6 : 0,
            y: isHovered && !shouldReduceMotion ? 0.6 : 0,
          }}
          transition={
            mounted
              ? { duration: 0.24, ease: EASE_SHEET }
              : { delay: 0.3, duration: 0.22, ease: EASE_SHEET }
          }
        />

        {INPUT_NODES.map((node, i) => (
          <motion.path
            key={node.id}
            d={node.edge}
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            className="text-ink-muted"
            initial={shouldReduceMotion ? { pathLength: 1, opacity: 0.7 } : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.75 }}
            transition={{
              delay: shouldReduceMotion ? 0 : 0.62 + i * 0.06,
              duration: 0.26,
              ease: EASE_SHEET,
            }}
          />
        ))}

        {hoverRun > 0 && !shouldReduceMotion && (
          <g key={`pulse-${hoverRun}`}>
            {INPUT_NODES.map((node, i) => (
              <motion.path
                key={`pulse-${node.id}`}
                d={node.edge}
                stroke="var(--brand-500)"
                strokeWidth="1.6"
                strokeLinecap="round"
                initial={{ pathLength: 0.38, pathOffset: -0.38, opacity: 0 }}
                animate={{ pathLength: 0.38, pathOffset: 1.0, opacity: [0, 1, 1, 0] }}
                transition={{
                  delay: i * 0.045,
                  duration: 0.45,
                  ease: EASE_SHEET,
                }}
              />
            ))}
          </g>
        )}

        {INPUT_NODES.map((node, i) => (
          <motion.circle
            key={`dot-${node.id}`}
            cx={node.cx}
            cy={node.cy}
            r="1.95"
            fill="currentColor"
            className={isHovered ? 'text-brand' : 'text-ink-secondary'}
            style={{ transformOrigin: `${node.cx}px ${node.cy}px`, transition: 'color 220ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            initial={shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              delay: shouldReduceMotion ? 0 : 0.42 + i * 0.07,
              duration: DURATION.ui,
              ease: EASE_SHEET,
            }}
          />
        ))}

        {!shouldReduceMotion && (
          <motion.circle
            key={`ring-${hoverRun}`}
            cx={JUDGE_NODE.cx}
            cy={JUDGE_NODE.cy}
            r={JUDGE_NODE.r}
            stroke={hoverRun > 0 ? 'var(--brand-500)' : 'currentColor'}
            strokeWidth="1.35"
            fill="none"
            className="text-ink"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: [0.95, 2.05], opacity: [0.7, 0] }}
            transition={{
              delay: hoverRun > 0 ? 0.28 : 0.92,
              duration: 0.48,
              ease: EASE_SHEET,
            }}
            style={{ transformOrigin: `${JUDGE_NODE.cx}px ${JUDGE_NODE.cy}px` }}
          />
        )}

        <motion.circle
          cx={JUDGE_NODE.cx}
          cy={JUDGE_NODE.cy}
          r={JUDGE_NODE.r}
          fill="currentColor"
          className="text-ink"
          style={{ transformOrigin: `${JUDGE_NODE.cx}px ${JUDGE_NODE.cy}px` }}
          initial={shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            delay: shouldReduceMotion ? 0 : 0.84,
            duration: DURATION.surface,
            ease: EASE_SHEET,
          }}
        />
      </svg>

      {showWordmark && (
        <motion.span
          initial={shouldReduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: shouldReduceMotion ? 0 : 0.56, duration: 0.34, ease: EASE_SHEET }}
          className={`font-medium tracking-[-0.03em] text-ink whitespace-nowrap ${wordmarkClassName || 'text-[15px]'}`}
        >
          Graph CV
        </motion.span>
      )}
    </span>
  );
}
