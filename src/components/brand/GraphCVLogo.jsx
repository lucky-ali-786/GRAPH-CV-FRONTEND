import React, { useState, useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const GRAPH_PATH = 'M 9 25 L 17 19 L 27 10';
const DOC_OUTLINE =
  'M 10.5 7.5 H 20.5 L 26 13 V 26.5 C 26 27.6 25.1 28.5 24 28.5 H 10.5 C 9.4 28.5 8.5 27.6 8.5 26.5 V 9.5 C 8.5 8.4 9.4 7.5 10.5 7.5 Z';
const DOC_FOLD = 'M 20.5 7.5 V 12 C 20.5 12.55 20.95 13 21.5 13 H 26';

const NODES = [
  { id: 'start', cx: 9, cy: 25, r: 2.1, delay: 0.04 },
  { id: 'pivot', cx: 17, cy: 19, r: 2.1, delay: 0.12 },
  { id: 'peak', cx: 27, cy: 10, r: 2.5, delay: 0.2 },
];

const SIZE_MAP = {
  sm: { px: 24, text: 'text-[14px]' },
  md: { px: 28, text: 'text-[15px]' },
  lg: { px: 34, text: 'text-[17px]' },
};

export default function GraphCVLogo({
  size = 'md',
  showWordmark = true,
  compact = false,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const [isHovered, setIsHovered] = useState(false);
  const [hoverCount, setHoverCount] = useState(0);

  const resolved = typeof size === 'number'
    ? { px: size, text: size >= 30 ? 'text-[16px]' : size <= 22 ? 'text-[13.5px]' : 'text-[14.5px]' }
    : SIZE_MAP[size] || SIZE_MAP.md;

  const clipId = `gcv-clip-${uid}`;
  const displayWordmark = showWordmark && !compact;

  const handleEnter = () => {
    setIsHovered(true);
    setHoverCount((prev) => prev + 1);
  };

  const handleLeave = () => {
    setIsHovered(false);
  };

  return (
    <motion.div
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex items-center gap-2.5 select-none shrink-0 ${className}`}
    >
      <svg
        width={resolved.px}
        height={resolved.px}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 overflow-visible"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="1" y="1" width="34" height="34" rx="9" />
          </clipPath>
          <linearGradient id={`${clipId}-shimmer`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3ECF8E" stopOpacity="0" />
            <stop offset="50%" stopColor="#3ECF8E" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#EDEDED" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect x="1" y="1" width="34" height="34" rx="9" fill="#111614" />

        <g clipPath={`url(#${clipId})`}>
          {hoverCount > 0 && !prefersReduced && (
            <motion.rect
              key={`shimmer-${hoverCount}`}
              x="-24"
              y="-6"
              width="20"
              height="48"
              fill={`url(#${clipId}-shimmer)`}
              transform="skewX(-22)"
              initial={{ x: '-120%', opacity: 0.9 }}
              animate={{ x: '140%', opacity: [0.85, 0.65, 0] }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            />
          )}

          <path
            d={DOC_OUTLINE}
            stroke="#3A4A43"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={DOC_FOLD}
            stroke="#3A4A43"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <motion.line
            x1="12"
            y1="14"
            x2="18.2"
            y2="14"
            stroke="#3A4A43"
            strokeWidth="1.25"
            strokeLinecap="round"
            initial={false}
            animate={{ x: isHovered && !prefersReduced ? 1.5 : 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.line
            x1="12"
            y1="17.2"
            x2="16.4"
            y2="17.2"
            stroke="#3A4A43"
            strokeWidth="1.25"
            strokeLinecap="round"
            initial={false}
            animate={{ x: isHovered && !prefersReduced ? 1.5 : 0 }}
            transition={{ duration: 0.28, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          />

          <path
            d={GRAPH_PATH}
            stroke="#26352E"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <motion.path
            key={`trace-${hoverCount}`}
            d={GRAPH_PATH}
            stroke="#3ECF8E"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={hoverCount > 0 && !prefersReduced ? { pathLength: 0 } : { pathLength: 1 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          />

          {hoverCount > 0 && !prefersReduced && (
            <motion.path
              key={`signal-${hoverCount}`}
              d={GRAPH_PATH}
              stroke="#E6FFF3"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0.14, pathOffset: -0.14, opacity: 0 }}
              animate={{ pathLength: 0.14, pathOffset: 1.02, opacity: [0, 1, 1, 0] }}
              transition={{ delay: 0.24, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          )}

          {!prefersReduced && (
            <motion.circle
              cx={27}
              cy={10}
              r={2.5}
              fill="none"
              stroke="#3ECF8E"
              strokeWidth="1.1"
              style={{ transformOrigin: '27px 10px' }}
              animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}

          {hoverCount > 0 && !prefersReduced && (
            <motion.circle
              key={`ripple-${hoverCount}`}
              cx={27}
              cy={10}
              r={2.5}
              fill="none"
              stroke="#3ECF8E"
              strokeWidth="1.4"
              style={{ transformOrigin: '27px 10px' }}
              initial={{ scale: 0.9, opacity: 0.9 }}
              animate={{ scale: 2.35, opacity: 0 }}
              transition={{ delay: 0.38, duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            />
          )}

          {NODES.map((node) => {
            const isPeak = node.id === 'peak';
            return (
              <motion.circle
                key={`${node.id}-${hoverCount}`}
                cx={node.cx}
                cy={node.cy}
                r={node.r}
                fill={isPeak ? '#3ECF8E' : '#111614'}
                stroke="#3ECF8E"
                strokeWidth={isPeak ? '0' : '1.45'}
                style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
                initial={hoverCount > 0 && !prefersReduced ? { scale: 0.7 } : { scale: 1 }}
                animate={{ scale: isHovered && !prefersReduced && isPeak ? 1.12 : 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 20,
                  delay: hoverCount > 0 ? node.delay : 0,
                }}
              />
            );
          })}
        </g>

        <motion.rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="9"
          fill="none"
          strokeWidth="1.25"
          initial={false}
          animate={{
            stroke: isHovered ? 'rgba(62, 207, 142, 0.55)' : '#222E29',
          }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      {displayWordmark && (
        <span className={`font-semibold tracking-[-0.025em] whitespace-nowrap inline-flex items-baseline ${resolved.text}`}>
          <span className="text-[#EDEDED]">Graph</span>
          <span className="relative ml-[0.18em] inline-block">
            <motion.span
              initial={false}
              animate={{
                color: isHovered ? '#3ECF8E' : '#8E9994',
                letterSpacing: isHovered && !prefersReduced ? '0.03em' : '-0.02em',
              }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block"
            >
              CV
            </motion.span>
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{
                scaleX: isHovered ? 1 : 0,
                opacity: isHovered ? 1 : 0,
              }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 right-0 -bottom-[2px] h-[1.5px] rounded-full bg-[#3ECF8E] origin-left"
            />
          </span>
        </span>
      )}
    </motion.div>
  );
}
